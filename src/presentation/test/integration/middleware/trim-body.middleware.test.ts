import request from "supertest";

import app from "../app";
import { appDevDependencies } from "../../../../config/dev-dependencies";
import { EMAIL_URL } from "../../../controller/registration/url";
import RegistrationPageType from "../../../controller/registration/PageType";
import LimitedPartnershipBuilder from "../../builder/LimitedPartnershipBuilder";
import { getUrl } from "../../utils";

describe("trimBodyMiddleware wiring", () => {
  beforeEach(() => {
    appDevDependencies.limitedPartnershipGateway.feedErrors();
  });

  it("should trim submitted values before they are sent to the API", async () => {
    const limitedPartnership = new LimitedPartnershipBuilder()
      .withId(appDevDependencies.limitedPartnershipGateway.submissionId)
      .build();
    appDevDependencies.limitedPartnershipGateway.feedLimitedPartnerships([limitedPartnership]);

    const res = await request(app).post(getUrl(EMAIL_URL)).send({
      pageType: RegistrationPageType.email,
      email: "  test@example.com \t"
    });

    expect(res.status).toBe(302);
    expect(appDevDependencies.limitedPartnershipGateway.limitedPartnerships[0].data?.email).toEqual("test@example.com");
  });
});
