import education from '../../data/dummy/education.json'
import experience from '../../data/dummy/experience.json'
import github from '../../data/dummy/github.json'

export type CareerLink = { label: string; href: string }
export type CareerAnswer = { text: string; links?: CareerLink[] }

export const suggestions = [
  'Professional experience', 'Technical skills', 'Industry experience',
  'Education & credentials', 'GitHub projects', 'Contact Barb',
]

export const greeting = 'Welcome! I’m Barb AI, your guide to Barb Gordon’s professional portfolio. Ask about her experience, technical skills, education, or projects.'
const profile = 'https://github.com/girlCoder8'
const linkedin = 'https://www.linkedin.com/in/barb-gordon-aka-batgirl/'
const contact: CareerAnswer = {
  text: 'Connect with Barb on LinkedIn to discuss a role, interview, availability, or compensation. I cannot confirm those details or schedule meetings on her behalf.',
  links: [{ label: 'Connect on LinkedIn', href: linkedin }, { label: 'GitHub profile', href: profile }],
}
const answers: { pattern: RegExp; answer: CareerAnswer }[] = [
  { pattern: /\b(contact|email|phone|linkedin|hire|interview|availability|available|salary|rate|remote|recruiter|meeting|schedule)\b/i, answer: contact },
  { pattern: /\b(education|degree|degrees|mba|college|university|credential|certification|certifications|school)\b/i,
    answer: { text: 'Barb’s published education includes:\n' + education.data.map(e => '• ' + e.subTitle + ' — ' + e.title).join('\n') + '\nFor certifications or transcripts, please contact Barb.' } },
  { pattern: /\b(github|projects?|repos?|repository|repositories|portfolio|examples?|code sample)\b/i,
    answer: { text: 'Explore Barb’s public GitHub portfolio for examples of automation, AI, data analytics and web development. Here are a few projects listed on her site:', links: [...github.data.filter((v, i, a) => i > 0 && a.findIndex(o => o.title === v.title) === i).slice(0, 6).map(r => ({ label: r.title, href: r.repositoryURL })), { label: 'All repositories', href: profile + '?tab=repositories' }] } },
  { pattern: /\b(lilly|bcforward|pharma|pharmaceutical)\b/i,
    answer: { text: 'Her portfolio describes automation architecture work for Eli Lilly through BCforward, including automating manual processes using Python, JavaScript and Power BI.' } },
  { pattern: /\b(mcdonald|mcdonalds|kiosk|pos|retail|point.of.sale)\b/i,
    answer: { text: 'Barb’s retail portfolio includes McDonald’s kiosk, POS, mobile and web automation, and NCR legacy desktop-to-web modernization and POS device work.' } },
  { pattern: /\b(cdc|healthcare|public health|hl7)\b/i,
    answer: { text: 'Her portfolio includes CDC dashboard development and automation of Excel data, plus experience with public healthcare and HL7.' } },
  { pattern: /\b(ey|ernst|perfecto|mobile testing)\b/i,
    answer: { text: 'Barb’s portfolio includes mobile testing leadership at EY, including evaluating mobile cloud testing, Perfecto Mobile and mobile automation frameworks.' } },
  { pattern: /\b(industry|industries|domain|domains|sector|sectors)\b/i,
    answer: { text: 'Barb’s published portfolio spans accounting, education, automotive, networking, public healthcare, banking and finance, sports, hospitals, retail/POS, telecommunications, federal government and military-related work.' } },
  { pattern: /\b(skill|skills|technology|technologies|stack|tools|python|java|javascript|selenium|cucumber|swift|react|sql|postgresql|aws|cloud|api|ai|ml|machine learning|automation framework)\b/i,
    answer: { text: 'Her listed technical skills include Python, Java, JavaScript, Swift, C#, SQL/PostgreSQL, React, Next.js, Node.js, Selenium, Cucumber, Appium, Perfecto Mobile, AWS, GitHub Actions, Streamlit, Power BI and JMeter. She specializes in building reusable automation frameworks, dashboards, and web/mobile solutions.' } },
  { pattern: /\b(experience|background|career|work|roles?|summary|qualifications|architect|leadership|resume|résumé|sdet|qa)\b/i,
    answer: { text: 'Barb is a Solutions & Automation Architect with a portfolio covering QA and development for web, mobile, APIs, AI/ML, analytics and cloud applications. Her published executive summary includes:\n' + experience.data.map(e => '• ' + e.title.trim() + ' — ' + e.description).join('\n') } },
  { pattern: /^(hi|hello|hey|good morning|good afternoon)[!.\s]*$/i, answer: { text: greeting } },
]
export function answerCareerQuestion(question: string): CareerAnswer {
  const normalized = question.trim().slice(0, 500)
  const found = answers.find(item => item.pattern.test(normalized))
  return found?.answer ?? {
    text: 'I can only answer questions grounded in Barb’s published portfolio. Try asking about automation architecture, technical skills, education, industries or GitHub projects. For other questions, please contact Barb directly.',
    links: [{ label: 'Connect on LinkedIn', href: linkedin }],
  }
}
