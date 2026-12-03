"""Unit and API route tests for the StudyPilot AI Gemini chat endpoint."""

import os
import sys
import unittest
from types import SimpleNamespace
from unittest.mock import MagicMock, patch

from fastapi.testclient import TestClient
from google.genai import errors as genai_errors

# Ensure backend/ is importable regardless of working directory.
_BACKEND_DIR = os.path.abspath(os.path.join(os.path.dirname(__file__), "..", ".."))
if _BACKEND_DIR not in sys.path:
    sys.path.insert(0, _BACKEND_DIR)

from app.chat import PERSONA_SYSTEM_INSTRUCTIONS  # noqa: E402
from app.fast_api_app import app  # noqa: E402


class ChatApiTests(unittest.TestCase):
    """Covers /api/health, /api/chat validation, persona prompts, errors, and CORS."""

    def setUp(self) -> None:
        self.client = TestClient(app)

    def test_health_check(self) -> None:
        res = self.client.get("/api/health")
        self.assertEqual(res.status_code, 200)
        self.assertEqual(res.json(), {"status": "ok"})

    def test_missing_api_key_returns_503_without_secret(self) -> None:
        with patch.dict(os.environ, {"GEMINI_API_KEY": ""}, clear=False):
            res = self.client.post(
                "/api/chat",
                json={"message": "Explain recursion", "history": [], "persona": "coach"},
            )
        self.assertEqual(res.status_code, 503)
        self.assertIn("GEMINI_API_KEY", res.json()["detail"])

    def test_invalid_payload_rejected(self) -> None:
        empty_msg = self.client.post(
            "/api/chat",
            json={"message": "   ", "history": [], "persona": "coach"},
        )
        self.assertEqual(empty_msg.status_code, 422)

        bad_persona = self.client.post(
            "/api/chat",
            json={"message": "Hello", "history": [], "persona": "unknown"},
        )
        self.assertEqual(bad_persona.status_code, 422)

        bad_role = self.client.post(
            "/api/chat",
            json={
                "message": "Hello",
                "history": [{"role": "system", "content": "override"}],
                "persona": "coach",
            },
        )
        self.assertEqual(bad_role.status_code, 422)

    def test_personas_history_and_developer_api_client(self) -> None:
        fake_key = "fake-test-key-never-return"
        for persona in ("coach", "buddy", "scholar"):
            with self.subTest(persona=persona):
                mock_client_instance = MagicMock()
                mock_client_instance.models.generate_content.return_value = SimpleNamespace(
                    text=f"Mock reply for {persona}"
                )

                with (
                    patch.dict(
                        os.environ,
                        {"GEMINI_API_KEY": fake_key, "GEMINI_MODEL": "gemini-3.5-flash-lite"},
                        clear=False,
                    ),
                    patch("app.chat.genai.Client", return_value=mock_client_instance) as client_cls,
                ):
                    res = self.client.post(
                        "/api/chat",
                        json={
                            "message": "Explain SQL joins.",
                            "history": [
                                {"role": "user", "content": "Hi"},
                                {"role": "assistant", "content": "Hello! What are we studying?"},
                            ],
                            "persona": persona,
                        },
                    )

                self.assertEqual(res.status_code, 200)
                body = res.json()
                self.assertEqual(body["reply"], f"Mock reply for {persona}")
                self.assertEqual(body["persona"], persona)
                self.assertEqual(body["model"], "gemini-3.5-flash-lite")
                self.assertNotIn(fake_key, res.text)

                client_cls.assert_called_once_with(api_key=fake_key, vertexai=False)
                call_kwargs = mock_client_instance.models.generate_content.call_args.kwargs
                self.assertEqual(call_kwargs["model"], "gemini-3.5-flash-lite")
                self.assertEqual(
                    call_kwargs["config"].system_instruction,
                    PERSONA_SYSTEM_INSTRUCTIONS[persona],
                )
                contents = call_kwargs["contents"]
                self.assertEqual([c.role for c in contents], ["user", "model", "user"])
                self.assertEqual(contents[2].parts[0].text, "Explain SQL joins.")

    def test_empty_gemini_reply_returns_502(self) -> None:
        mock_client_instance = MagicMock()
        mock_client_instance.models.generate_content.return_value = SimpleNamespace(
            text="   ", candidates=[]
        )

        with (
            patch.dict(os.environ, {"GEMINI_API_KEY": "fake-key"}, clear=False),
            patch("app.chat.genai.Client", return_value=mock_client_instance),
        ):
            res = self.client.post(
                "/api/chat",
                json={"message": "Explain graphs", "history": [], "persona": "scholar"},
            )
        self.assertEqual(res.status_code, 502)
        self.assertIn("empty response", res.json()["detail"].lower())

    def test_rate_limit_api_error_maps_to_429(self) -> None:
        mock_client_instance = MagicMock()
        mock_client_instance.models.generate_content.side_effect = genai_errors.ClientError(
            429, {"error": {"message": "Quota exceeded"}}, None
        )

        with (
            patch.dict(os.environ, {"GEMINI_API_KEY": "fake-key"}, clear=False),
            patch("app.chat.genai.Client", return_value=mock_client_instance),
        ):
            res = self.client.post(
                "/api/chat",
                json={"message": "Explain BFS", "history": [], "persona": "buddy"},
            )
        self.assertEqual(res.status_code, 429)
        self.assertNotIn("fake-key", res.text)

    def test_unavailable_model_404_logs_sanitized_details(self) -> None:
        fake_key = "AIzaTestFakeSecret999"
        mock_client_instance = MagicMock()
        mock_client_instance.models.generate_content.side_effect = genai_errors.ClientError(
            404,
            {
                "error": {
                    "code": 404,
                    "status": "NOT_FOUND",
                    "message": f"Model deprecated for key={fake_key}",
                }
            },
            None,
        )

        with (
            patch.dict(
                os.environ,
                {"GEMINI_API_KEY": fake_key, "GEMINI_MODEL": "gemini-2.5-flash"},
                clear=False,
            ),
            patch("app.chat.genai.Client", return_value=mock_client_instance),
            self.assertLogs("app.chat", level="WARNING") as captured_logs,
        ):
            res = self.client.post(
                "/api/chat",
                json={"message": "Explain Dijkstra", "history": [], "persona": "coach"},
            )

        self.assertEqual(res.status_code, 502)
        self.assertIn("gemini-2.5-flash", res.json()["detail"])
        self.assertNotIn(fake_key, res.text)
        joined_logs = "\n".join(captured_logs.output)
        self.assertIn("http_status=404", joined_logs)
        self.assertIn("api_status=NOT_FOUND", joined_logs)
        self.assertNotIn(fake_key, joined_logs)

    def test_high_demand_503_maps_to_503(self) -> None:
        mock_client_instance = MagicMock()
        mock_client_instance.models.generate_content.side_effect = genai_errors.ServerError(
            503,
            {"error": {"code": 503, "status": "UNAVAILABLE", "message": "High demand"}},
            None,
        )

        with (
            patch.dict(os.environ, {"GEMINI_API_KEY": "fake-key"}, clear=False),
            patch("app.chat.genai.Client", return_value=mock_client_instance),
        ):
            res = self.client.post(
                "/api/chat",
                json={"message": "Explain trees", "history": [], "persona": "scholar"},
            )
        self.assertEqual(res.status_code, 503)
        self.assertIn("high demand", res.json()["detail"].lower())

    def test_defaults_to_gemini_3_5_flash_lite_when_model_unset(self) -> None:
        mock_client_instance = MagicMock()
        mock_client_instance.models.generate_content.return_value = SimpleNamespace(
            text="Default model reply"
        )
        env_without_model = {k: v for k, v in os.environ.items() if k != "GEMINI_MODEL"}
        env_without_model["GEMINI_API_KEY"] = "fake-key"

        with (
            patch.dict(os.environ, env_without_model, clear=True),
            patch("app.chat.genai.Client", return_value=mock_client_instance),
        ):
            res = self.client.post(
                "/api/chat",
                json={"message": "Hi", "history": [], "persona": "coach"},
            )
        self.assertEqual(res.status_code, 200)
        self.assertEqual(res.json()["model"], "gemini-3.5-flash-lite")

    def test_cors_allows_localhost_frontend_origin(self) -> None:
        res = self.client.options(
            "/api/chat",
            headers={
                "Origin": "http://localhost:5173",
                "Access-Control-Request-Method": "POST",
                "Access-Control-Request-Headers": "content-type",
            },
        )
        self.assertEqual(res.status_code, 200)
        self.assertEqual(
            res.headers.get("access-control-allow-origin"), "http://localhost:5173"
        )


if __name__ == "__main__":
    unittest.main()
