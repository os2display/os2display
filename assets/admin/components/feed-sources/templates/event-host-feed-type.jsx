import React from "react";
import { useTranslation } from "react-i18next";
import FormInput from "../../util/forms/form-input";

// Feed-source form for `App\Feed\BrugByenFeedType` and `App\Feed\KkBibliotekFeedType`.
//
// Both fields live in the feed source's `secrets`. Both feed types declare
// `host` and `api_path` with `exposeValue => true`, so a saved value is sent
// back to the admin and the form can show it when the source is reopened.
const EventHostFeedType = ({ handleInput, formStateObject }) => {
  const { t } = useTranslation("common", {
    keyPrefix: "event-host-feed-type",
  });
  return (
    <>
      <FormInput
        name="host"
        type="text"
        className="mb-2"
        label={t("host")}
        helpText={t("host-help")}
        required
        onChange={handleInput}
        value={formStateObject?.host}
      />
      <FormInput
        name="api_path"
        type="text"
        label={t("api-path")}
        helpText={t("api-path-help")}
        onChange={handleInput}
        value={formStateObject?.api_path}
      />
    </>
  );
};

export default EventHostFeedType;
