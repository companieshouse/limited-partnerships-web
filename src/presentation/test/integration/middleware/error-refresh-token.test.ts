import { Request, Response, NextFunction } from "express";
import { refreshTokenErrorHandler } from "../../../../middlewares/error.middleware";
import RefreshTokenError from "../../../../domain/entities/RefreshTokenError";
import { CHS_URL } from "../../../../config/constants";

jest.mock("../../../../utils/logger");

describe("refreshTokenErrorHandler", () => {
  const redirect = jest.fn();
  const next = jest.fn();

  const handle = (originalUrl: string) =>
    refreshTokenErrorHandler(
      new RefreshTokenError("Error on refresh token"),
      { originalUrl, query: {} } as unknown as Request,
      { redirect } as unknown as Response,
      next as NextFunction
    );

  beforeEach(() => {
    jest.clearAllMocks();
  });

  it("should use the requested path as the return_to URL", () => {
    handle("/limited-partnerships/name");

    expect(redirect).toHaveBeenCalledWith(`/signin?return_to=${encodeURIComponent("/limited-partnerships/name")}`);
  });

  it.each([
    ["a protocol-relative URL", "//evil.com/limited-partnerships/name"],
    ["a backslash URL", "/\\evil.com/limited-partnerships/name"],
    ["an absolute URL", "https://evil.com/limited-partnerships/name"]
  ])("should not use %s as the return_to URL", (_description, originalUrl) => {
    handle(originalUrl);

    expect(redirect).toHaveBeenCalledWith(`/signin?return_to=${encodeURIComponent(CHS_URL)}`);
  });
});
