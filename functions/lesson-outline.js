"use strict";

function buildLessonOutline(modules) {
  return (modules?.phases || []).flatMap((phase) =>
    (phase.sections || []).flatMap((section, sectionIndex) => {
      const guide = section.learningGuide;
      if (!guide) return [];
      return [{
        id: guide.topicId,
        title: guide.title,
        chapter: phase.title,
        term: phase.term,
        phaseId: phase.id,
        sectionIndex,
        aliases: guide.aliases || [],
        practiceQuestionIds: guide.practiceQuestionIds || []
      }];
    })
  );
}

module.exports = { buildLessonOutline };
