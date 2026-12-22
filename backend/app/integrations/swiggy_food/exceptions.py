class SwiggyMcpError(Exception):
    """Base exception for Swiggy Food MCP integration errors."""


class SwiggyMcpAuthError(SwiggyMcpError):
    """Raised when Swiggy OAuth 2.1 authentication is missing, expired, or rejected."""


class SwiggyMcpTimeoutError(SwiggyMcpError):
    """Raised when an MCP request times out."""


class SwiggyMcpUnavailableError(SwiggyMcpError):
    """Raised when the Swiggy Food MCP server is unreachable or returns 5xx."""


class SwiggyMcpToolError(SwiggyMcpError):
    """Raised when an MCP tool invocation returns an unsuccessful tool result."""
