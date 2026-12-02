import request from "supertest";

import app from "../app";
import { appDevDependencies } from "../../../../config/dev-dependencies";
import { APPLICATION_CACHE_KEY } from "../../../../config/constants";
import { ADD_GENERAL_PARTNER_PERSON_URL, EMAIL_URL } from "../../../controller/registration/url";
import { ENTER_REGISTERED_OFFICE_ADDRESS_URL } from "../../../controller/addressLookUp/url/registration";
import RegistrationPageType from "../../../controller/registration/PageType";
import AddressPageType from "../../../controller/addressLookUp/PageType";
import LimitedPartnershipBuilder from "../../builder/LimitedPartnershipBuilder";
import { getUrl } from "../../utils";

describe("trimBodyMiddleware wiring", () => {
  beforeEach(() => {
    const limitedPartnership = new LimitedPartnershipBuilder()
      .withId(appDevDependencies.limitedPartnershipGateway.submissionId)
      .build();
    appDevDependencies.limitedPartnershipGateway.feedLimitedPartnerships([limitedPartnership]);
    appDevDependencies.limitedPartnershipGateway.feedErrors();
  });

  it("should trim submitted values before they are sent to the API", async () => {
    const res = await request(app).post(getUrl(EMAIL_URL)).send({
      pageType: RegistrationPageType.email,
      email: "  test@example.com \t"
    });

    expect(res.status).toBe(302);
    expect(appDevDependencies.limitedPartnershipGateway.limitedPartnerships[0].data?.email).toEqual("test@example.com");
  });

  it("should trim all address fields before they are saved to the cache", async () => {
    appDevDependencies.cacheRepository.feedCache(null);

    const res = await request(app).post(getUrl(ENTER_REGISTERED_OFFICE_ADDRESS_URL)).send({
      pageType: AddressPageType.enterRegisteredOfficeAddress,
      premises: " 4 ",
      address_line_1: "  DUNCALF STREET ",
      address_line_2: " ",
      locality: "  STOKE-ON-TRENT  ",
      region: " STAFFORDSHIRE ",
      postal_code: "ST6 3LJ",
      country: "England"
    });

    expect(res.status).toBe(302);
    expect(
      appDevDependencies.cacheRepository.cache?.[APPLICATION_CACHE_KEY]?.[
        appDevDependencies.transactionGateway.transactionId
      ]?.registered_office_address
    ).toEqual({
      premises: "4",
      address_line_1: "DUNCALF STREET",
      address_line_2: "",
      locality: "STOKE-ON-TRENT",
      region: "STAFFORDSHIRE",
      postal_code: "ST6 3LJ",
      country: "England"
    });
  });

  it("should trim general partner person details before they are sent to the API", async () => {
    appDevDependencies.generalPartnerGateway.feedGeneralPartners([]);

    const res = await request(app).post(getUrl(ADD_GENERAL_PARTNER_PERSON_URL)).send({
      pageType: RegistrationPageType.addGeneralPartnerPerson,
      forename: "  Joe ",
      surname: " Bloggs  ",
      previous_name: "true",
      former_names: "  Joe  Smith ",
      nationality1: "British",
      not_disqualified_statement_checked: "true",
      "date_of_birth-day": "01",
      "date_of_birth-month": "11",
      "date_of_birth-year": "1987"
    });

    expect(res.status).toBe(302);
    expect(appDevDependencies.generalPartnerGateway.generalPartners).toHaveLength(1);
    expect(appDevDependencies.generalPartnerGateway.generalPartners[0].data).toEqual(
      expect.objectContaining({
        forename: "Joe",
        surname: "Bloggs",
        former_names: "Joe  Smith"
      })
    );
  });
});
