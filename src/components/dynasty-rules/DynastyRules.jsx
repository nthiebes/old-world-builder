import PropTypes from "prop-types";

import { RulesWithIcon } from "../rules-index";

import "./DynastyRules.css";

/**
 * Shows the name of the selected dynasty with links to its rules
 */
export const DynastyRules = ({ army, dynasty }) => {
  const dynastyData = army?.dynasties?.find(({ id }) => id === dynasty);

  if (!dynastyData) {
    return null;
  }

  return (
    <p className="dynasty-rules">
      <RulesWithIcon textObject={dynastyData} />
      {" / "}
      <RulesWithIcon textObject={dynastyData.armyRules} />
    </p>
  );
};

DynastyRules.propTypes = {
  army: PropTypes.object,
  dynasty: PropTypes.string,
};
