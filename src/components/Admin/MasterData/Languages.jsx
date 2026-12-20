
"use client";

import MasterDataList from "./MasterDataList";

const Languages = () => {
  return (
    <MasterDataList
      config={{
        title: "Manage Languages",
        label: "Language",
        endpoint: "languages",
        idField: "lang_id",
        nameField: "language_name",
        field: "language_name",
      }}
    />
  );
};

export default Languages;
