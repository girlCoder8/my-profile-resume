import { answerCareerQuestion, suggestions } from '../src/features/career-assistant/knowledge'
describe('portfolio grounded assistant', () => {
  test.each(suggestions)('answers quick question %s', (question) => {
    expect(answerCareerQuestion(question).text.length).toBeGreaterThan(30)
    expect(answerCareerQuestion(question).text).not.toContain('I can only answer')
  })
  test('known education and experience', () => {
    expect(answerCareerQuestion('MBA').text).toContain('Brenau University')
    expect(answerCareerQuestion('What did she do for Eli Lilly?').text).toContain('Python')
    expect(answerCareerQuestion('Does Barb know Selenium?').text).toContain('Selenium')
  })
  test('unknown topics and compensation do not make up facts', () => {
    expect(answerCareerQuestion('What is her bank account number?').text).toContain('I can only answer')
    expect(answerCareerQuestion('What is her salary?').text).toContain('cannot confirm')
  })
})
