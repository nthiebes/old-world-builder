import React from "react";
import PropTypes from "prop-types";
import { FormattedMessage } from "react-intl";
import classNames from "classnames";

import { Icon } from "../icon";

import "./ValidationMessage.css";

export const ValidationMessage = ({
  error,
  className,
  spaceBefore,
  spaceAfter,
  onClick,
}) => {
  const content = (
    <>
      <Icon symbol="error" color="red" className="validation-message__icon" />
      <span className="validation-message__body">
        <span className="validation-message__title">
          <FormattedMessage id={error.message} values={error} />
        </span>
        {error.rule && (
          <span className="validation-message__rule">
            <FormattedMessage id={error.rule} values={error} />
          </span>
        )}
        {error.fix && (
          <span className="validation-message__fix">
            <FormattedMessage id={error.fix} values={error} />
          </span>
        )}
      </span>
    </>
  );
  const classes = classNames(
    "validation-message",
    onClick && "validation-message--button",
    spaceBefore && "validation-message--space-before",
    spaceAfter && "validation-message--space-after",
    className,
  );

  if (onClick) {
    return (
      <button type="button" className={classes} onClick={onClick}>
        {content}
      </button>
    );
  }

  return <p className={classes}>{content}</p>;
};

ValidationMessage.propTypes = {
  error: PropTypes.shape({
    message: PropTypes.string.isRequired,
    rule: PropTypes.string,
    fix: PropTypes.string,
  }).isRequired,
  className: PropTypes.string,
  spaceBefore: PropTypes.bool,
  spaceAfter: PropTypes.bool,
  onClick: PropTypes.func,
};
