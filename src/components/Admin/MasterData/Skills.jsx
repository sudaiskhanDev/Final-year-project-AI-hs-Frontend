
"use client";

import MasterDataList from "./MasterDataList";

const Skills = () => {
  return (
    <MasterDataList
      config={{
        title: "Manage Skills",
        label: "Skill",
        endpoint: "skills",
        idField: "skill_id",
        nameField: "skill_name",
        field: "skill_name",
      }}
    />
  );
};

export default Skills;
