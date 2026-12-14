import request from "supertest";
import app from "../../app";
import { appDevDependencies } from "../../../../../config/dev-dependencies";
import { getUrl, setLocalesEnabled, testTranslations, toEscapedHtml } from "../../../utils";
import { ApiErrors } from "../../../../../domain/entities/UIErrors";

import {
  ADD_PERSON_WITH_SIGNIFICANT_CONTROL_INDIVIDUAL_PERSON_URL,
  ADD_PERSON_WITH_SIGNIFICANT_CONTROL_INDIVIDUAL_PERSON_WITH_IDS_URL,
  DOES_INDIVIDUAL_PERSON_REQUIRE_PROTECTION_URL,
  WHICH_TYPE_OF_NATURE_OF_CONTROL_INDIVIDUAL_PERSON_URL,
} from "../../../../controller/registration/url";

import RegistrationPageType from "../../../../controller/registration/PageType";
import PersonWithSignificantControlBuilder from "../../../builder/PersonWithSignificantControlBuilder";
import TransactionBuilder from "../../../builder/TransactionBuilder";
import LimitedPartnershipBuilder from "../../../builder/LimitedPartnershipBuilder";
import TransactionPersonWithSignificantControl from "../../../../../domain/entities/TransactionPersonWithSignificantControl";
import { PersonWithSignificantControlType } from "@companieshouse/api-sdk-node/dist/services/limited-partnerships";
import { enTranslationText, cyTranslationText } from "../../../../../test/utils/locales";
describe("Add Person With Significant Control Individual Person Page", () => {
  const URL = getUrl(ADD_PERSON_WITH_SIGNIFICANT_CONTROL_INDIVIDUAL_PERSON_URL);
  const REDIRECT_URL = getUrl(WHICH_TYPE_OF_NATURE_OF_CONTROL_INDIVIDUAL_PERSON_URL);

  beforeEach(() => {
    setLocalesEnabled(false);

    const transaction = new TransactionBuilder().build();
    appDevDependencies.transactionGateway.feedTransactions([transaction]);

    const limitedPartnership = new LimitedPartnershipBuilder().build();
    appDevDependencies.limitedPartnershipGateway.feedLimitedPartnerships([limitedPartnership]);

    appDevDependencies.personWithSignificantControlGateway.feedPersonsWithSignificantControl([]);
    appDevDependencies.personWithSignificantControlGateway.feedErrors(null);
  });

  describe("Get Add Individual Person Page", () => {
    it.each([
      ["English", "en", enTranslationText],
      ["Welsh", "cy", cyTranslationText]
    ])(
      "should load the add individual person page with %s text",
      async (description: string, lang: string, translationText: any) => {
        setLocalesEnabled(true);
        const res = await request(app).get(`${URL}?lang=${lang}`);

        expect(res.status).toBe(200);

        expect(res.text).toContain(
          `${translationText.personWithSignificantControl.addPersonWithSignificantControl.addIndividualPerson.title} - ${translationText.serviceRegistration} - GOV.UK`
        );

        testTranslations(res.text, translationText.personWithSignificantControl.addPersonWithSignificantControl, [
          "addOtherRegistrablePerson",
          "addRelevantLegalEntity",
          "addProtectedIndividualPersonConfirm",
          "commonEntityFields"
        ]);
      }
    );

    it("should contain a back link to the secure PSC selection page", async () => {
      const res = await request(app).get(
        getUrl(ADD_PERSON_WITH_SIGNIFICANT_CONTROL_INDIVIDUAL_PERSON_URL)
      );

      const BACK_LINK = getUrl(DOES_INDIVIDUAL_PERSON_REQUIRE_PROTECTION_URL);

      expect(res.status).toBe(200);

      expect(res.text).toContain(BACK_LINK);
    });

    it("should load data from api", async () => {
      const URL = getUrl(ADD_PERSON_WITH_SIGNIFICANT_CONTROL_INDIVIDUAL_PERSON_WITH_IDS_URL);

      const personWithSignificantControl = new PersonWithSignificantControlBuilder()
        .isIndividualPerson()
        .withId(appDevDependencies.personWithSignificantControlGateway.personWithSignificantControlId)
        .build();
      appDevDependencies.personWithSignificantControlGateway.feedPersonsWithSignificantControl([
        personWithSignificantControl
      ]);

      const res = await request(app).get(URL);

      expect(res.status).toBe(200);
      expect(res.text).toContain(`<option value="${personWithSignificantControl?.data?.title}" selected>${personWithSignificantControl?.data?.title}</option>`);
      expect(res.text).toContain(`name="forename" type="text" value="${personWithSignificantControl?.data?.forename}"`);
      expect(res.text).toContain(`name="middle_names" type="text" value="${personWithSignificantControl?.data?.middle_names}"`);
      expect(res.text).toContain(`name="surname" type="text" value="${personWithSignificantControl?.data?.surname}"`);

      const dob = personWithSignificantControl?.data?.date_of_birth || "";
      const [year, month, day] = dob.split("-");

      expect(res.text).toContain(`name="date_of_birth-day" type="text" value="${day}"`);
      expect(res.text).toContain(`name="date_of_birth-month" type="text" value="${month}"`);
      expect(res.text).toContain(`name="date_of_birth-year" type="text" value="${year}"`);

      expect(res.text).toContain(`<option value="${personWithSignificantControl?.data?.nationality1}" selected>${personWithSignificantControl?.data?.nationality1}</option>`);
      expect(res.text).toContain(`<option value="${personWithSignificantControl?.data?.nationality2}" selected>${personWithSignificantControl?.data?.nationality2}</option>`);
    });

    it("should populate other title if not in title list", async () => {
      const URL = getUrl(ADD_PERSON_WITH_SIGNIFICANT_CONTROL_INDIVIDUAL_PERSON_WITH_IDS_URL);

      const personWithSignificantControl = new PersonWithSignificantControlBuilder()
        .isIndividualPerson()
        .withTitle("Something else")
        .withId(appDevDependencies.personWithSignificantControlGateway.personWithSignificantControlId)
        .build();
      appDevDependencies.personWithSignificantControlGateway.feedPersonsWithSignificantControl([
        personWithSignificantControl
      ]);

      const res = await request(app).get(URL);

      expect(res.status).toBe(200);
      expect(res.text).toContain(`<option value="OTHER" selected>OTHER</option>`);
      expect(res.text).toContain(`name="title_other" type="text" value="${personWithSignificantControl?.data?.title}"`);
    });
  });

  describe("Post Add Individual Person Page", () => {
    it("should send the individual person details", async () => {
      const personWithSignificantControl = new PersonWithSignificantControlBuilder().isIndividualPerson().build();

      expect(appDevDependencies.personWithSignificantControlGateway.personsWithSignificantControl).toHaveLength(0);

      const res = await request(app)
        .post(URL)
        .send({
          pageType: RegistrationPageType.addPersonWithSignificantControlIndividualPerson,
          type: PersonWithSignificantControlType.INDIVIDUAL_PERSON,
          ...personWithSignificantControl.data
        });

      expect(res.status).toBe(302);
      expect(res.text).toContain(`Redirecting to ${REDIRECT_URL}`);

      expect(appDevDependencies.personWithSignificantControlGateway.personsWithSignificantControl).toHaveLength(1);
      expect(appDevDependencies.personWithSignificantControlGateway.personsWithSignificantControl[0].data.type).toEqual(
        PersonWithSignificantControlType.INDIVIDUAL_PERSON
      );
    });

    it("should return a validation error when invalid data is entered", async () => {
      const personWithSignificantControl = new PersonWithSignificantControlBuilder().isIndividualPerson().build();

      const apiErrors: ApiErrors = {
        errors: {
          consent_checked: "Consent is required",
          title: "Title is invalid",
          forename: "Forename is invalid",
          middle_names: "Middle names are invalid",
          surname: "Surname is invalid",
          date_of_birth: "Date of birth is invalid",
          nationality1: "Primary nationality is required",
          nationality2: "Secondary nationality must be different"
        }
      };

      appDevDependencies.personWithSignificantControlGateway.feedErrors(apiErrors);

      const res = await request(app)
        .post(URL)
        .send({
          pageType: RegistrationPageType.addPersonWithSignificantControlIndividualPerson,
          type: PersonWithSignificantControlType.INDIVIDUAL_PERSON,
          ...personWithSignificantControl.data,
          forename: "INVALID-CHARACTERS"
        });

      expect(res.status).toBe(200);
      expect(res.text).toContain("Consent is required");
      expect(res.text).toContain("Title is invalid");
      expect(res.text).toContain("Forename is invalid");
      expect(res.text).toContain("Middle names are invalid");
      expect(res.text).toContain("Surname is invalid");
      expect(res.text).toContain("Date of birth is invalid");
      expect(res.text).toContain("Primary nationality is required");
      expect(res.text).toContain("Secondary nationality must be different");
    });

    it("should set title value to be value of the other title value", async () => {
      const personWithSignificantControl = new PersonWithSignificantControlBuilder()
        .isIndividualPerson()
        .withTitle("OTHER")
        .withTitleOther("Custom Title")
        .build();

      expect(appDevDependencies.personWithSignificantControlGateway.personsWithSignificantControl).toHaveLength(0);

      const res = await request(app)
        .post(URL)
        .send({
          pageType: RegistrationPageType.addPersonWithSignificantControlIndividualPerson,
          type: PersonWithSignificantControlType.INDIVIDUAL_PERSON,
          ...personWithSignificantControl.data
        });

      expect(res.status).toBe(302);
      expect(res.text).toContain(`Redirecting to ${REDIRECT_URL}`);

      expect(appDevDependencies.personWithSignificantControlGateway.personsWithSignificantControl).toHaveLength(1);
      expect(appDevDependencies.personWithSignificantControlGateway.personsWithSignificantControl[0].data.title).toEqual(
        "Custom Title"
      );
    });

    it.each([
      ["en", enTranslationText.errorMessages.personWithSignificantControl.addIndividualPerson.otherTitleShouldBeEmpty],
      ["cy", cyTranslationText.errorMessages.personWithSignificantControl.addIndividualPerson.otherTitleShouldBeEmpty]
    ])("should display an error if other title is provided when title is not OTHER for %s", async (lang, expectedMsg) => {
      const personWithSignificantControl = new PersonWithSignificantControlBuilder()
        .isIndividualPerson()
        .withTitle("MR")
        .withTitleOther("Custom Title")
        .build();

      setLocalesEnabled(true);

      const res = await request(app)
        .post(`${URL}?lang=${lang}`)
        .send({
          pageType: RegistrationPageType.addPersonWithSignificantControlIndividualPerson,
          type: PersonWithSignificantControlType.INDIVIDUAL_PERSON,
          ...personWithSignificantControl.data
        });

      expect(res.status).toBe(200);
      expect(res.text).toContain(toEscapedHtml(expectedMsg));

      setLocalesEnabled(false);
    });

    it.each([
      [
        "en",
        enTranslationText.errorMessages.personWithSignificantControl.addIndividualPerson.otherTitleMissing,
        enTranslationText.personWithSignificantControl.addPersonWithSignificantControl.addIndividualPerson.titles.other
      ],
      [
        "cy",
        cyTranslationText.errorMessages.personWithSignificantControl.addIndividualPerson.otherTitleMissing,
        cyTranslationText.personWithSignificantControl.addPersonWithSignificantControl.addIndividualPerson.titles.other
      ]
    ])("should display an error if other title is missing when title is OTHER for %s", async (lang, expectedMsg, otherTitleValue) => {
      const personWithSignificantControl = new PersonWithSignificantControlBuilder()
        .isIndividualPerson()
        .withTitle(otherTitleValue)
        .withTitleOther("")
        .build();

      setLocalesEnabled(true);

      const res = await request(app)
        .post(`${URL}?lang=${lang}`)
        .send({
          pageType: RegistrationPageType.addPersonWithSignificantControlIndividualPerson,
          type: PersonWithSignificantControlType.INDIVIDUAL_PERSON,
          ...personWithSignificantControl.data
        });

      expect(res.status).toBe(200);
      expect(res.text).toContain(toEscapedHtml(expectedMsg));

      setLocalesEnabled(false);
    });
  });

  describe("Patch Add Individual Person Page", () => {
    const URL = getUrl(ADD_PERSON_WITH_SIGNIFICANT_CONTROL_INDIVIDUAL_PERSON_WITH_IDS_URL);
    let personWithSignificantControl: TransactionPersonWithSignificantControl;

    beforeEach(() => {
      personWithSignificantControl = new PersonWithSignificantControlBuilder()
        .isIndividualPerson()
        .withId(appDevDependencies.personWithSignificantControlGateway.personWithSignificantControlId)
        .build();
      appDevDependencies.personWithSignificantControlGateway.feedPersonsWithSignificantControl([
        personWithSignificantControl
      ]);
    });

    it("should update the individual person details", async () => {
      const res = await request(app)
        .post(URL)
        .send({
          pageType: RegistrationPageType.addPersonWithSignificantControlIndividualPerson,
          type: PersonWithSignificantControlType.INDIVIDUAL_PERSON,
          ...personWithSignificantControl.data,
          forename: "forename updated"
        });

      expect(res.status).toBe(302);
      expect(res.text).toContain(`Redirecting to ${REDIRECT_URL}`);

      expect(
        appDevDependencies.personWithSignificantControlGateway.personsWithSignificantControl[0].data.forename
      ).toEqual("forename updated");
    });

    it("should return a validation error when invalid data is entered", async () => {
      const apiErrors: ApiErrors = {
        errors: { forename: "Forename is invalid" }
      };

      appDevDependencies.personWithSignificantControlGateway.feedErrors(apiErrors);

      const res = await request(app)
        .post(URL)
        .send({
          pageType: RegistrationPageType.addPersonWithSignificantControlIndividualPerson,
          type: PersonWithSignificantControlType.INDIVIDUAL_PERSON,
          ...personWithSignificantControl.data,
          forename: "INVALID-CHARACTERS"
        });

      expect(res.status).toBe(200);
      expect(res.text).toContain("Forename is invalid");
    });
  });

  describe("Date of birth validations", () => {
    const cases: Array<[string, string, string, string, string, string]> = [
      ["missing all", "", "", "", "en", enTranslationText.errorMessages.dateOfBirth.missing],
      ["day missing", "", "3", "1976", "en", enTranslationText.errorMessages.dateOfBirth.dayMissing],
      ["month missing", "1", "", "1976", "en", enTranslationText.errorMessages.dateOfBirth.monthMissing],
      ["year missing", "1", "3", "", "en", enTranslationText.errorMessages.dateOfBirth.yearMissing],
      ["day & month missing", "", "", "1976", "en", enTranslationText.errorMessages.dateOfBirth.dayAndMonthMissing],
      ["month & year missing", "1", "", "", "en", enTranslationText.errorMessages.dateOfBirth.monthAndYearMissing],
      ["day & year missing", "", "3", "", "en", enTranslationText.errorMessages.dateOfBirth.dayAndYearMissing],
      ["invalid chars", "aa", "bb", "1976", "en", enTranslationText.errorMessages.dateOfBirth.invalidChars],
      ["invalid date (29 Feb non leap year)", "29", "2", "2019", "en", enTranslationText.errorMessages.dateOfBirth.invalid],
      ["in future", "1", "1", "2099", "en", enTranslationText.errorMessages.dateOfBirth.notInPast],
      ["day too long", "123", "1", "1976", "en", enTranslationText.errorMessages.dateOfBirth.dayInvalidLength],
      ["month too long", "1", "123", "1976", "en", enTranslationText.errorMessages.dateOfBirth.monthInvalidLength],
      ["year wrong length", "1", "1", "76", "en", enTranslationText.errorMessages.dateOfBirth.yearInvalidLength],
      ["year > 150 years ago", "1", "1", (new Date().getFullYear() - 151).toString(), "en", enTranslationText.errorMessages.dateOfBirth.dateTooFarInThePast],

      ["missing all", "", "", "", "cy", cyTranslationText.errorMessages.dateOfBirth.missing],
      ["day missing", "", "3", "1976", "cy", cyTranslationText.errorMessages.dateOfBirth.dayMissing],
      ["month missing", "1", "", "1976", "cy", cyTranslationText.errorMessages.dateOfBirth.monthMissing],
      ["year missing", "1", "3", "", "cy", cyTranslationText.errorMessages.dateOfBirth.yearMissing],
      ["day & month missing", "", "", "1976", "cy", cyTranslationText.errorMessages.dateOfBirth.dayAndMonthMissing],
      ["month & year missing", "1", "", "", "cy", cyTranslationText.errorMessages.dateOfBirth.monthAndYearMissing],
      ["day & year missing", "", "3", "", "cy", cyTranslationText.errorMessages.dateOfBirth.dayAndYearMissing],
      ["invalid chars", "aa", "bb", "1976", "cy", cyTranslationText.errorMessages.dateOfBirth.invalidChars],
      ["invalid date (29 Feb non leap year)", "29", "2", "2019", "cy", cyTranslationText.errorMessages.dateOfBirth.invalid],
      ["in future", "1", "1", "2099", "cy", cyTranslationText.errorMessages.dateOfBirth.notInPast],
      ["day too long", "123", "1", "1976", "cy", cyTranslationText.errorMessages.dateOfBirth.dayInvalidLength],
      ["month too long", "1", "123", "1976", "cy", cyTranslationText.errorMessages.dateOfBirth.monthInvalidLength],
      ["year wrong length", "1", "1", "76", "cy", cyTranslationText.errorMessages.dateOfBirth.yearInvalidLength],
      ["year > 150 years ago", "1", "1", (new Date().getFullYear() - 151).toString(), "cy", cyTranslationText.errorMessages.dateOfBirth.dateTooFarInThePast]
    ];

    it.each(cases)(
      "shows %s validation",
      async (_desc: string, day: string, month: string, year: string, lang: string, expectedMsg: string) => {
        const person = new PersonWithSignificantControlBuilder().isIndividualPerson().build();
        setLocalesEnabled(true);

        const res = await request(app)
          .post(`${URL}?lang=${lang}`)
          .send({
            pageType: RegistrationPageType.addPersonWithSignificantControlIndividualPerson,
            type: PersonWithSignificantControlType.INDIVIDUAL_PERSON,
            ...person.data,
            "date_of_birth-day": day,
            "date_of_birth-month": month,
            "date_of_birth-year": year
          });
        expect(res.status).toBe(200);
        expect(res.text).toContain(expectedMsg);

        setLocalesEnabled(false);
      }
    );

    it("should accept leap day 29 Feb 2024", async () => {
      const personWithSignificantControl = new PersonWithSignificantControlBuilder().isIndividualPerson().build();

      expect(appDevDependencies.personWithSignificantControlGateway.personsWithSignificantControl).toHaveLength(0);

      const res = await request(app)
        .post(URL)
        .send({
          pageType: RegistrationPageType.addPersonWithSignificantControlIndividualPerson,
          type: PersonWithSignificantControlType.INDIVIDUAL_PERSON,
          ...personWithSignificantControl.data,
          "date_of_birth-day": "29",
          "date_of_birth-month": "2",
          "date_of_birth-year": "2024"
        });

      expect(res.status).toBe(302);
      expect(res.text).toContain(`Redirecting to ${REDIRECT_URL}`);

      expect(appDevDependencies.personWithSignificantControlGateway.personsWithSignificantControl).toHaveLength(1);
    });

    it("should not accept today's date", async () => {
      const personWithSignificantControl = new PersonWithSignificantControlBuilder().isIndividualPerson().build();

      expect(appDevDependencies.personWithSignificantControlGateway.personsWithSignificantControl).toHaveLength(0);

      const today = new Date();
      const day = String(today.getDate());
      const month = String(today.getMonth() + 1);
      const year = String(today.getFullYear());

      const res = await request(app)
        .post(URL)
        .send({
          pageType: RegistrationPageType.addPersonWithSignificantControlIndividualPerson,
          type: PersonWithSignificantControlType.INDIVIDUAL_PERSON,
          ...personWithSignificantControl.data,
          "date_of_birth-day": day,
          "date_of_birth-month": month,
          "date_of_birth-year": year
        });

      expect(res.status).toBe(200);
      expect(res.text).toContain(enTranslationText.errorMessages.dateOfBirth.notInPast);

      expect(appDevDependencies.personWithSignificantControlGateway.personsWithSignificantControl).toHaveLength(0);
    });
  });

  describe("Individual person field validations", () => {
    it.each([
      ["en", enTranslationText.errorMessages.personWithSignificantControl.addIndividualPerson.consentCheckedMissing],
      ["cy", cyTranslationText.errorMessages.personWithSignificantControl.addIndividualPerson.consentCheckedMissing]
    ])("shows consent checked missing validation for %s", async (lang, expectedMsg) => {
      const person = new PersonWithSignificantControlBuilder().isIndividualPerson().build();

      setLocalesEnabled(true);
      const url = `${URL}?lang=${lang}`;

      const res = await request(app)
        .post(url)
        .send({
          pageType: RegistrationPageType.addPersonWithSignificantControlIndividualPerson,
          type: PersonWithSignificantControlType.INDIVIDUAL_PERSON,
          ...person.data,
          consent_checked: "false"
        });

      expect(res.status).toBe(200);
      expect(res.text).toContain(expectedMsg);

      setLocalesEnabled(false);
    });

    it.each([
      ["en", enTranslationText],
      ["cy", cyTranslationText]
    ])("shows title invalid validation for %s", async (lang, errorTranslations) => {
      const person = new PersonWithSignificantControlBuilder().isIndividualPerson().build();

      setLocalesEnabled(true);
      const url = `${URL}?lang=${lang}`;

      const res = await request(app)
        .post(url)
        .send({
          pageType: RegistrationPageType.addPersonWithSignificantControlIndividualPerson,
          type: PersonWithSignificantControlType.INDIVIDUAL_PERSON,
          ...person.data,
          title: "±",
        });

      expect(res.status).toBe(200);
      expect(res.text).toContain("id=\"title-error\"");
      expect(res.text).toContain(errorTranslations.errorMessages.personWithSignificantControl.addIndividualPerson.titleInvalid);

      setLocalesEnabled(false);
    });

    it.each([
      ["en", enTranslationText],
      ["cy", cyTranslationText]
    ])("shows title too long validation for %s", async (lang, errorTranslations) => {
      const person = new PersonWithSignificantControlBuilder().isIndividualPerson().build();
      const longTitle = "A".repeat(51);

      setLocalesEnabled(true);
      const url = `${URL}?lang=${lang}`;

      const res = await request(app)
        .post(url)
        .send({
          pageType: RegistrationPageType.addPersonWithSignificantControlIndividualPerson,
          type: PersonWithSignificantControlType.INDIVIDUAL_PERSON,
          ...person.data,
          title: longTitle,
        });

      expect(res.status).toBe(200);
      expect(res.text).toContain("id=\"title-error\"");
      expect(res.text).toContain(errorTranslations.errorMessages.personWithSignificantControl.addIndividualPerson.titleTooLong);

      setLocalesEnabled(false);
    });

    it.each([
      ["en", enTranslationText, enTranslationText],
      ["cy", cyTranslationText, cyTranslationText]
    ])("shows other title invalid validation for %s", async (lang, errorTranslations, translationText) => {
      const person = new PersonWithSignificantControlBuilder().isIndividualPerson().build();

      setLocalesEnabled(true);
      const url = `${URL}?lang=${lang}`;

      const res = await request(app)
        .post(url)
        .send({
          pageType: RegistrationPageType.addPersonWithSignificantControlIndividualPerson,
          type: PersonWithSignificantControlType.INDIVIDUAL_PERSON,
          ...person.data,
          title: translationText.personWithSignificantControl.addPersonWithSignificantControl.addIndividualPerson.titles.other,
          title_other: "±"
        });

      expect(res.status).toBe(200);
      expect(res.text).toContain("id=\"title_other-error\"");
      expect(res.text).toContain(errorTranslations.errorMessages.personWithSignificantControl.addIndividualPerson.otherTitleInvalid);

      setLocalesEnabled(false);
    });

    it.each([
      ["en", enTranslationText, enTranslationText],
      ["cy", cyTranslationText, cyTranslationText]
    ])("shows other title too long validation for %s", async (lang, errorTranslations, translationText) => {
      const person = new PersonWithSignificantControlBuilder().isIndividualPerson().build();
      const longTitle = "A".repeat(51);

      setLocalesEnabled(true);
      const url = `${URL}?lang=${lang}`;

      const res = await request(app)
        .post(url)
        .send({
          pageType: RegistrationPageType.addPersonWithSignificantControlIndividualPerson,
          type: PersonWithSignificantControlType.INDIVIDUAL_PERSON,
          ...person.data,
          title: translationText.personWithSignificantControl.addPersonWithSignificantControl.addIndividualPerson.titles.other,
          title_other: longTitle
        });

      expect(res.status).toBe(200);
      expect(res.text).toContain("id=\"title_other-error\"");
      expect(res.text).toContain(errorTranslations.errorMessages.personWithSignificantControl.addIndividualPerson.otherTitleTooLong);

      setLocalesEnabled(false);
    });

    it.each([
      ["en", enTranslationText.errorMessages.personWithSignificantControl.addIndividualPerson.firstNameMissing],
      ["cy", cyTranslationText.errorMessages.personWithSignificantControl.addIndividualPerson.firstNameMissing]
    ])("shows first name missing validation for %s", async (lang, expectedMsg) => {
      const person = new PersonWithSignificantControlBuilder().isIndividualPerson().build();

      setLocalesEnabled(true);
      const url = `${URL}?lang=${lang}`;

      const res = await request(app)
        .post(url)
        .send({
          pageType: RegistrationPageType.addPersonWithSignificantControlIndividualPerson,
          type: PersonWithSignificantControlType.INDIVIDUAL_PERSON,
          ...person.data,
          forename: ""
        });

      expect(res.status).toBe(200);
      expect(res.text).toContain(expectedMsg);

      setLocalesEnabled(false);
    });

    it.each([
      ["en", enTranslationText.errorMessages.personWithSignificantControl.addIndividualPerson.firstNameInvalid],
      ["cy", cyTranslationText.errorMessages.personWithSignificantControl.addIndividualPerson.firstNameInvalid]
    ])("shows first name invalid validation for %s", async (lang, expectedMsg) => {
      const person = new PersonWithSignificantControlBuilder().isIndividualPerson().build();

      setLocalesEnabled(true);
      const url = `${URL}?lang=${lang}`;

      const res = await request(app)
        .post(url)
        .send({
          pageType: RegistrationPageType.addPersonWithSignificantControlIndividualPerson,
          type: PersonWithSignificantControlType.INDIVIDUAL_PERSON,
          ...person.data,
          forename: "±"
        });

      expect(res.status).toBe(200);
      expect(res.text).toContain(expectedMsg);

      setLocalesEnabled(false);
    });

    it.each([
      ["en", enTranslationText.errorMessages.personWithSignificantControl.addIndividualPerson.firstNameTooLong],
      ["cy", cyTranslationText.errorMessages.personWithSignificantControl.addIndividualPerson.firstNameTooLong]
    ])("shows first name too long validation for %s", async (lang, expectedMsg) => {
      const person = new PersonWithSignificantControlBuilder().isIndividualPerson().build();
      const longName = "A".repeat(51);

      setLocalesEnabled(true);
      const url = `${URL}?lang=${lang}`;

      const res = await request(app)
        .post(url)
        .send({
          pageType: RegistrationPageType.addPersonWithSignificantControlIndividualPerson,
          type: PersonWithSignificantControlType.INDIVIDUAL_PERSON,
          ...person.data,
          forename: longName
        });

      expect(res.status).toBe(200);
      expect(res.text).toContain(expectedMsg);

      setLocalesEnabled(false);
    });

    it.each([
      ["en", enTranslationText.errorMessages.personWithSignificantControl.addIndividualPerson.middleNamesInvalid],
      ["cy", cyTranslationText.errorMessages.personWithSignificantControl.addIndividualPerson.middleNamesInvalid]
    ])("shows middle names invalid validation for %s", async (lang, expectedMsg) => {
      const person = new PersonWithSignificantControlBuilder().isIndividualPerson().build();

      setLocalesEnabled(true);
      const url = `${URL}?lang=${lang}`;

      const res = await request(app)
        .post(url)
        .send({
          pageType: RegistrationPageType.addPersonWithSignificantControlIndividualPerson,
          type: PersonWithSignificantControlType.INDIVIDUAL_PERSON,
          ...person.data,
          middle_names: "±"
        });

      expect(res.status).toBe(200);
      expect(res.text).toContain(expectedMsg);

      setLocalesEnabled(false);
    });

    it.each([
      ["en", enTranslationText.errorMessages.personWithSignificantControl.addIndividualPerson.middleNamesTooLong],
      ["cy", cyTranslationText.errorMessages.personWithSignificantControl.addIndividualPerson.middleNamesTooLong]
    ])("shows middle names too long validation for %s", async (lang, expectedMsg) => {
      const person = new PersonWithSignificantControlBuilder().isIndividualPerson().build();
      const longNames = "A".repeat(51);

      setLocalesEnabled(true);
      const url = `${URL}?lang=${lang}`;

      const res = await request(app)
        .post(url)
        .send({
          pageType: RegistrationPageType.addPersonWithSignificantControlIndividualPerson,
          type: PersonWithSignificantControlType.INDIVIDUAL_PERSON,
          ...person.data,
          middle_names: longNames
        });

      expect(res.status).toBe(200);
      expect(res.text).toContain(expectedMsg);

      setLocalesEnabled(false);
    });

    it.each([
      ["en", enTranslationText.errorMessages.personWithSignificantControl.addIndividualPerson.lastNameMissing],
      ["cy", cyTranslationText.errorMessages.personWithSignificantControl.addIndividualPerson.lastNameMissing]
    ])("shows last name missing validation for %s", async (lang, expectedMsg) => {
      const person = new PersonWithSignificantControlBuilder().isIndividualPerson().build();

      setLocalesEnabled(true);
      const url = `${URL}?lang=${lang}`;

      const res = await request(app)
        .post(url)
        .send({
          pageType: RegistrationPageType.addPersonWithSignificantControlIndividualPerson,
          type: PersonWithSignificantControlType.INDIVIDUAL_PERSON,
          ...person.data,
          surname: ""
        });

      expect(res.status).toBe(200);
      expect(res.text).toContain(expectedMsg);

      setLocalesEnabled(false);
    });

    it.each([
      ["en", enTranslationText.errorMessages.personWithSignificantControl.addIndividualPerson.lastNameInvalid],
      ["cy", cyTranslationText.errorMessages.personWithSignificantControl.addIndividualPerson.lastNameInvalid]
    ])("shows last name invalid validation for %s", async (lang, expectedMsg) => {
      const person = new PersonWithSignificantControlBuilder().isIndividualPerson().build();

      setLocalesEnabled(true);
      const url = `${URL}?lang=${lang}`;

      const res = await request(app)
        .post(url)
        .send({
          pageType: RegistrationPageType.addPersonWithSignificantControlIndividualPerson,
          type: PersonWithSignificantControlType.INDIVIDUAL_PERSON,
          ...person.data,
          surname: "±"
        });

      expect(res.status).toBe(200);
      expect(res.text).toContain(expectedMsg);

      setLocalesEnabled(false);
    });

    it.each([
      ["en", enTranslationText.errorMessages.personWithSignificantControl.addIndividualPerson.lastNameTooLong],
      ["cy", cyTranslationText.errorMessages.personWithSignificantControl.addIndividualPerson.lastNameTooLong]
    ])("shows last name too long validation for %s", async (lang, expectedMsg) => {
      const person = new PersonWithSignificantControlBuilder().isIndividualPerson().build();
      const longSurname = "A".repeat(161);

      setLocalesEnabled(true);
      const url = `${URL}?lang=${lang}`;

      const res = await request(app)
        .post(url)
        .send({
          pageType: RegistrationPageType.addPersonWithSignificantControlIndividualPerson,
          type: PersonWithSignificantControlType.INDIVIDUAL_PERSON,
          ...person.data,
          surname: longSurname
        });

      expect(res.status).toBe(200);
      expect(res.text).toContain(expectedMsg);

      setLocalesEnabled(false);
    });

    it.each([
      ["en", enTranslationText.errorMessages.personWithSignificantControl.addIndividualPerson.nationality1Missing],
      ["cy", cyTranslationText.errorMessages.personWithSignificantControl.addIndividualPerson.nationality1Missing]
    ])("shows nationality1 missing validation for %s", async (lang, expectedMsg) => {
      const person = new PersonWithSignificantControlBuilder().isIndividualPerson().build();

      setLocalesEnabled(true);
      const url = `${URL}?lang=${lang}`;

      const res = await request(app)
        .post(url)
        .send({
          pageType: RegistrationPageType.addPersonWithSignificantControlIndividualPerson,
          type: PersonWithSignificantControlType.INDIVIDUAL_PERSON,
          ...person.data,
          nationality1: ""
        });

      expect(res.status).toBe(200);
      expect(res.text).toContain(expectedMsg);

      setLocalesEnabled(false);
    });

    it.each([
      ["en", enTranslationText.errorMessages.personWithSignificantControl.addIndividualPerson.nationality2Same],
      ["cy", cyTranslationText.errorMessages.personWithSignificantControl.addIndividualPerson.nationality2Same]
    ])("shows nationality2 same validation for %s", async (lang, expectedMsg) => {
      const person = new PersonWithSignificantControlBuilder().isIndividualPerson().build();

      setLocalesEnabled(true);
      const url = `${URL}?lang=${lang}`;

      const res = await request(app)
        .post(url)
        .send({
          pageType: RegistrationPageType.addPersonWithSignificantControlIndividualPerson,
          type: PersonWithSignificantControlType.INDIVIDUAL_PERSON,
          ...person.data,
          nationality1: "British",
          nationality2: "British"
        });

      expect(res.status).toBe(200);
      expect(res.text).toContain(expectedMsg);
      setLocalesEnabled(false);
    });
  });
});
