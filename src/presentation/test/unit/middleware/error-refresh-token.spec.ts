import { Request, Response, NextFunction } from "express";
import { refreshTokenErrorHandler } from "../../../../middlewares/error.middleware";
import RefreshTokenError from "../../../../domain/entities/RefreshTokenError";
import { CHS_URL } from "../../../../config/constants";

jest.mock("../../../../utils/logger");

describe("refreshTokenErrorHandler", () => {
  const redirect = jest.fn();
  const next = jest.fn();

  const handle = (
    originalUrl: string,
    {
      query = {},
      sessionLang,
      locals = {}
    }: { query?: Record<string, string>; sessionLang?: string; locals?: Record<string, unknown> } = {}
  ) =>
    refreshTokenErrorHandler(
      new RefreshTokenError("Error on refresh token"),
      { originalUrl, query, session: { data: { lang: sessionLang } } } as unknown as Request,
      { redirect, locals } as unknown as Response,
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

  describe("language", () => {
    const url = "/limited-partnerships/name";
    const signInUrl = `/signin?return_to=${encodeURIComponent(url)}`;

    it("should use the language from the session when the URL has no lang", () => {
      handle(url, { sessionLang: "cy", locals: { languageEnabled: true, lang: "cy" } });

      expect(redirect).toHaveBeenCalledWith(`${signInUrl}&lang=cy`);
    });

    it("should use the resolved language when the URL has a lang", () => {
      handle(`${url}?lang=cy`, { query: { lang: "cy" }, locals: { languageEnabled: true, lang: "cy" } });

      expect(redirect).toHaveBeenCalledWith(
        `/signin?return_to=${encodeURIComponent(`${url}?lang=cy`)}&lang=cy`
      );
    });

    it("should not add a lang when Welsh is disabled", () => {
      handle(`${url}?lang=cy`, { query: { lang: "cy" }, locals: { languageEnabled: false, lang: "en" } });

      expect(redirect).toHaveBeenCalledWith(`/signin?return_to=${encodeURIComponent(`${url}?lang=cy`)}`);
    });

    it("should not add a lang when the user has not chosen one", () => {
      handle(url, { locals: { languageEnabled: true, lang: "en" } });

      expect(redirect).toHaveBeenCalledWith(signInUrl);
    });
  });
});
