const questPools = (role = '', degree = '') => {
  const context = `${role} ${degree}`.toLowerCase();
  if (/developer|engineer|computer|software|data|bca|mca|coding|tech/.test(context)) return [
    ['Edge-Case Scout', 'Take one coding problem and write down two edge cases before running it.'],
    ['Explain It to Aria', 'Explain one data structure or algorithm in three clear sentences without notes.'],
    ['Bug Tracker', 'Review one code snippet or project and identify a small improvement you can make.']
  ];
  if (/business|commerce|mba|bba|account|finance|market|sales|management/.test(context)) return [
    ['Case-Study Cartographer', 'Choose a familiar business and connect one course concept to a real decision it makes.'],
    ['Numbers Navigator', 'Explain one finance, accounting, or analytics idea with a small example.'],
    ['Customer Compass', 'Write one question that would help you understand a customer’s real need.']
  ];
  if (/design|ux|product|creative|art/.test(context)) return [
    ['Design Observer', 'Notice one design choice in an app you use and explain who it helps.'],
    ['Idea Sketcher', 'Describe one small improvement to a product and the user problem it solves.'],
    ['Portfolio Pathfinder', 'Write a short caption explaining one decision in your project or practice work.']
  ];
  if (/teacher|education|teaching|humanities|history|literature|law|social|arts|research|phd/.test(context)) return [
    ['Knowledge Keeper', 'Explain one idea from your subject as if you were teaching a beginner.'],
    ['Evidence Explorer', 'Find one claim in your notes and write what evidence supports it.'],
    ['Question Weaver', 'Write one thoughtful question that could lead to a useful class discussion.']
  ];
  if (/health|medical|nurs|biology|science|pharmacy/.test(context)) return [
    ['Careful Observer', 'Summarize one topic from your course and note one detail you want to verify.'],
    ['Science Sleuth', 'Describe one concept from class using a simple everyday example.'],
    ['Recall Ranger', 'Write three short recall prompts for a subject you are studying.']
  ];
  return [
    ['Curiosity Compass', 'Explain one idea you learned recently using a simple example.'],
    ['Focus Finder', 'Choose one small study task and write how you will know it is complete.'],
    ['Future Mapper', 'Name one skill for your goal and one way to practise it this week.']
  ];
};

function createIslandSideQuest({ role = '', degree = '', userId = '', date = new Date().toISOString().slice(0, 10) } = {}) {
  const pool = questPools(role, degree);
  const seed = `${date}:${userId}`;
  const index = [...seed].reduce((sum, character) => sum + character.charCodeAt(0), 0) % pool.length;
  const [title, detail] = pool[index];
  return { id: `${date}-${index}`, title, detail, minutes: 10 };
}

module.exports = { createIslandSideQuest };
