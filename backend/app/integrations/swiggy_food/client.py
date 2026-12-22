from typing import Any

import httpx
from mcp import ClientSession
from mcp.client.streamable_http import streamablehttp_client

from app.core.config import get_settings
from app.core.logging import get_logger
from app.integrations.swiggy_food.exceptions import (
    SwiggyMcpAuthError,
    SwiggyMcpTimeoutError,
    SwiggyMcpToolError,
    SwiggyMcpUnavailableError,
)

logger = get_logger(__name__)


class SwiggyFoodMcpClient:
    """
    Stateless Streamable HTTP MCP client for Swiggy Food (https://mcp.swiggy.com/food).
    Uses the official Python MCP SDK without exposing SDK internals to FastAPI routes.
    """

    def __init__(
        self,
        endpoint_url: str | None = None,
        timeout_seconds: float | None = None,
    ) -> None:
        settings = get_settings()
        self.endpoint_url = endpoint_url or settings.SWIGGY_MCP_FOOD_URL
        self.timeout_seconds = (
            timeout_seconds
            if timeout_seconds is not None
            else settings.SWIGGY_MCP_TIMEOUT_SECONDS
        )

    async def list_tools(self, access_token: str) -> list[dict[str, Any]]:
        if not access_token:
            raise SwiggyMcpAuthError(
                "Swiggy OAuth 2.1 access token is required."
            )

        headers = {"Authorization": f"Bearer {access_token}"}
        try:
            async with streamablehttp_client(
                url=self.endpoint_url,
                headers=headers,
                timeout=self.timeout_seconds,
            ) as (read_stream, write_stream, _):
                async with ClientSession(read_stream, write_stream) as session:
                    await session.initialize()
                    tools_result = await session.list_tools()
                    return [
                        {
                            "name": t.name,
                            "description": t.description,
                            "inputSchema": t.inputSchema,
                        }
                        for t in tools_result.tools
                    ]
        except httpx.TimeoutException as exc:
            logger.warning("Swiggy Food MCP tools/list timed out.")
            raise SwiggyMcpTimeoutError(
                "Swiggy Food MCP request timed out."
            ) from exc
        except httpx.HTTPStatusError as exc:
            self._handle_http_status_error(exc)
        except Exception as exc:
            logger.error("Swiggy Food MCP connection failed: %s", exc.__class__.__name__)
            raise SwiggyMcpUnavailableError(
                "Unable to connect to Swiggy Food MCP."
            ) from exc
        return []

    async def call_tool(
        self,
        tool_name: str,
        arguments: dict[str, Any],
        access_token: str,
    ) -> dict[str, Any]:
        if not access_token:
            raise SwiggyMcpAuthError(
                "Swiggy OAuth 2.1 access token is required."
            )

        headers = {"Authorization": f"Bearer {access_token}"}
        try:
            async with streamablehttp_client(
                url=self.endpoint_url,
                headers=headers,
                timeout=self.timeout_seconds,
            ) as (read_stream, write_stream, _):
                async with ClientSession(read_stream, write_stream) as session:
                    await session.initialize()
                    result = await session.call_tool(tool_name, arguments)

                    if getattr(result, "isError", False):
                        raise SwiggyMcpToolError(
                            f"Swiggy Food MCP tool '{tool_name}' returned an error."
                        )

                    structured = getattr(result, "structuredContent", None)
                    if isinstance(structured, dict):
                        return structured
                    return {}
        except SwiggyMcpToolError:
            raise
        except httpx.TimeoutException as exc:
            logger.warning("Swiggy Food MCP tool '%s' timed out.", tool_name)
            raise SwiggyMcpTimeoutError(
                "Swiggy Food MCP request timed out."
            ) from exc
        except httpx.HTTPStatusError as exc:
            self._handle_http_status_error(exc)
        except Exception as exc:
            logger.error(
                "Swiggy Food MCP tool '%s' failed: %s",
                tool_name,
                exc.__class__.__name__,
            )
            raise SwiggyMcpUnavailableError(
                "Unable to reach Swiggy Food MCP service."
            ) from exc
        return {}

    @staticmethod
    def _handle_http_status_error(exc: httpx.HTTPStatusError) -> None:
        status_code = exc.response.status_code
        if status_code in (401, 403):
            raise SwiggyMcpAuthError(
                "Swiggy OAuth session is invalid or expired."
            ) from exc
        raise SwiggyMcpUnavailableError(
            f"Swiggy Food MCP returned HTTP {status_code}."
        ) from exc
