import PropTypes from "prop-types";

import { RuleWithIcon } from "../rules-index";

import { Select } from "./Select";
import "./SelectWithRule.css";

/**
 * Select with a button that opens the rules of the selected option.
 * The button is hidden if there is no rule with that name.
 */
export const SelectWithRule = ({ ruleName, ...props }) => (
  <div className="select-with-rule">
    <Select {...props} />
    <RuleWithIcon name={ruleName} isDark className="select-with-rule__icon" />
  </div>
);

SelectWithRule.propTypes = {
  ruleName: PropTypes.string,
};
