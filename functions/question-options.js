"use strict";

// Keep option wording while removing typography that can distinguish the keyed answer.
function plainQuestionOption(value) {
  return String(value)
    .replace(/\*\*((?:`[^`]+`|(?!\*\*)[^\n])+?)\*\*/g, "$1")
    .replace(/`([^`]+)`/g, "$1");
}

module.exports = { plainQuestionOption };
