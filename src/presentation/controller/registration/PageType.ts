enum RegistrationPageType {
  continueSavedFiling = "continue-saved-filing",
  partnershipType = "partnership-type",
  partnershipName = "partnership-name",
  email = "registered-email-address",
  jurisdiction = "jurisdiction",
  term = "partnership-term",
  sic = "standard-industrial-classification-code",

  generalPartners = "general-partners",
  generalPartnerType = "general-partner-type",
  addGeneralPartnerPerson = "add-general-partner-person",
  addGeneralPartnerLegalEntity = "add-general-partner-legal-entity",
  reviewGeneralPartners = "review-general-partners",
  removeGeneralPartner = "remove-general-partner",

  limitedPartners = "limited-partners",
  limitedPartnerType = "limited-partner-type",
  addLimitedPartnerPerson = "add-limited-partner-person",
  addLimitedPartnerLegalEntity = "add-limited-partner-legal-entity",
  reviewLimitedPartners = "review-limited-partners",
  removeLimitedPartner = "remove-limited-partner",

  tellUsAboutPscPage = "tell-us-about-people-with-significant-control",
  willLimitedPartnershipHavePsc = "will-the-partnership-have-any-people-with-significant-control",
  areYouSureYouWantToDeletePscs = "are-you-sure-you-want-to-delete-pscs",
  personWithSignificantControlChoice = "person-with-significant-control-choice",
  doesIndividualPscRequireProtection = "does-individual-psc-require-protection",
  addPersonWithSignificantControlIndividualPerson = "add-person-with-significant-control-individual-person",
  addPersonWithSignificantControlProtectedIndividualPersonConfirm = "add-person-with-significant-control-protected-individual-person-confirm",
  addPersonWithSignificantControlRelevantLegalEntity = "add-person-with-significant-control-relevant-legal-entity",
  addPersonWithSignificantControlOtherRegistrablePerson = "add-person-with-significant-control-other-registrable-person",
  whichTypeOfNatureOfControlRelevantLegalEntity = "which-type-of-nature-of-control-relevant-legal-entity",
  whichTypeOfNatureOfControlOtherRegistrablePerson = "which-type-of-nature-of-control-other-registrable-person",
  whichTypeOfNatureOfControlIndividualPerson = "which-type-of-nature-of-control-individual-person",
  addNatureOfControlIndividual = "add-nature-of-control-individual",
  addNatureOfControlFirm = "add-nature-of-control-firm",
  addNatureOfControlTrust = "add-nature-of-control-trust",
  reviewPersonsWithSignificantControl = "review-persons-with-significant-control",
  removePersonWithSignificantControl = "remove-person-with-significant-control",

  checkYourAnswers = "check-your-answers",
  next = "next"
}

export const isWhichTypeOfNatureOfControlPage = (pageType: string): boolean => {
  return (
    pageType === RegistrationPageType.whichTypeOfNatureOfControlRelevantLegalEntity ||
    pageType === RegistrationPageType.whichTypeOfNatureOfControlOtherRegistrablePerson ||
    pageType === RegistrationPageType.whichTypeOfNatureOfControlIndividualPerson
  );
};

export const isAddNatureOfControlPage = (pageType: string): boolean => {
  return (
    pageType === RegistrationPageType.addNatureOfControlIndividual ||
    pageType === RegistrationPageType.addNatureOfControlFirm ||
    pageType === RegistrationPageType.addNatureOfControlTrust
  );
};

const isAddPartnerLegalEntityPageTypes: string[] = [
  RegistrationPageType.addGeneralPartnerLegalEntity,
  RegistrationPageType.addLimitedPartnerLegalEntity
];

export const isAddPartnerLegalEntityPage = (pageType: string): boolean => {
  return isAddPartnerLegalEntityPageTypes.includes(pageType);
};

export default RegistrationPageType;
