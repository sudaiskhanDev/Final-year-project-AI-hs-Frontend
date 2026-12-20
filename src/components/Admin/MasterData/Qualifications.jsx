
"use client";

import MasterDataList from "./MasterDataList";

const Qualifications = () => {
  return (
    <MasterDataList
      config={{
        title: "Manage Qualifications",
        label: "Qualification",
        endpoint: "qualifications",
        idField: "qualification_id",
        nameField: "qualification_name",
        field: "qualification_name",
      }}
    />
  );
};

export default Qualifications;
