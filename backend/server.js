const express = require('express');
const cors = require('cors');
const fs = require('fs');
const path = require('path');

const app = express();
const PORT = process.env.PORT || 3000;

app.use(cors());
app.use(express.json());

const DATA_DIR = path.join(__dirname, 'data');
const WAITLIST_FILE = path.join(DATA_DIR, 'waitlist.json');

// Ensure data directory exists
if (!fs.existsSync(DATA_DIR)) {
  fs.mkdirSync(DATA_DIR, { recursive: true });
}

// Health check endpoint
app.get('/api/health', (req, res) => {
  res.json({
    status: 'ok',
    message: 'MELDA backend is operating smoothly',
    timestamp: new Date().toISOString()
  });
});

// Waitlist signup endpoint
app.post('/api/waitlist', (req, res) => {
  const { name, email, role } = req.body;

  if (!email) {
    return res.status(400).json({ error: 'Email is required.' });
  }

  try {
    let waitlist = [];
    if (fs.existsSync(WAITLIST_FILE)) {
      const data = fs.readFileSync(WAITLIST_FILE, 'utf8');
      waitlist = JSON.parse(data || '[]');
    }

    // Check if email already exists
    if (waitlist.some(user => user.email === email)) {
      return res.status(400).json({ error: 'This email is already registered on our waitlist.' });
    }

    const newUser = {
      name: name || 'Anonymous',
      email,
      role: role || 'Educator',
      signupDate: new Date().toISOString()
    };

    waitlist.push(newUser);
    fs.writeFileSync(WAITLIST_FILE, JSON.stringify(waitlist, null, 2), 'utf8');

    res.status(201).json({
      success: true,
      message: 'Thank you for joining the MELDA waitlist! We will keep you updated on our progress.'
    });
  } catch (error) {
    console.error('Error saving waitlist user:', error);
    res.status(500).json({ error: 'Failed to save waitlist registration. Please try again later.' });
  }
});

// Mock Inclusivity & Accessibility Analyzer
app.post('/api/analyze', (req, res) => {
  const { text } = req.body;

  if (!text || text.trim() === '') {
    return res.status(400).json({ error: 'Please provide some text to analyze.' });
  }

  // Simulate complex text analysis
  const issues = [];
  const lowercaseText = text.toLowerCase();

  // 1. Check for gendered/non-inclusive language
  if (lowercaseText.includes('guys') || lowercaseText.includes('mankind') || lowercaseText.includes('chairman')) {
    issues.push({
      category: 'Inclusivity',
      type: 'Gendered Language',
      severity: 'medium',
      message: 'Consider using gender-neutral alternatives to promote a welcoming classroom environment.',
      details: 'Detected terms like "guys" or "mankind".',
      suggestion: 'Replace with "everyone", "students", "team", "humanity", or "chairperson".'
    });
  }

  // 2. Check for ableist terms or idioms
  if (lowercaseText.includes('crazy') || lowercaseText.includes('dumb') || lowercaseText.includes('blind to') || lowercaseText.includes('crippled')) {
    issues.push({
      category: 'Inclusivity',
      type: 'Ableist Terminology',
      severity: 'high',
      message: 'Avoid words that reference disabilities in a casual or negative context.',
      details: 'Detected potentially insensitive terminology.',
      suggestion: 'Replace "crazy" with "wild" or "unpredictable"; replace "dumb" with "unwise"; replace "blind to" with "unaware of".'
    });
  }

  // 3. Readability & Sentence Length
  const sentences = text.split(/[.!?]+/).filter(Boolean);
  const longSentences = sentences.filter(s => s.trim().split(/\s+/).length > 25);
  if (longSentences.length > 0) {
    issues.push({
      category: 'Accessibility',
      type: 'Readability',
      severity: 'medium',
      message: 'Some sentences are very long, which can make reading difficult for students with cognitive load constraints or neurodivergent students.',
      details: `Found ${longSentences.length} sentence(s) with more than 25 words.`,
      suggestion: 'Break down complex sentences into shorter, punchier thoughts.'
    });
  }

  // 4. Jargon or acronym warning
  if (/[A-Z]{3,}/.test(text) && !lowercaseText.includes('define') && !lowercaseText.includes('stands for')) {
    issues.push({
      category: 'Accessibility',
      type: 'Unexplained Acronyms',
      severity: 'low',
      message: 'Ensure all abbreviations and acronyms are defined on their first usage.',
      details: 'Detected uppercase acronyms that may lack inline definitions.',
      suggestion: 'Add the full text representation in parentheses, for example: Universal Design for Learning (UDL).'
    });
  }

  // Calculate score out of 100
  let score = 100 - (issues.length * 15);
  if (score < 40) score = 40; // minimum score floor

  // Overall evaluation message
  let overallEvaluation = 'Your content is excellent! Very inclusive and accessible.';
  if (score < 90 && score >= 75) {
    overallEvaluation = 'Good draft. Making a few quick adjustments will significantly improve accessibility.';
  } else if (score < 75) {
    overallEvaluation = 'Some potential barriers detected. We recommend addressing the flagged issues to ensure all students can engage fully.';
  }

  setTimeout(() => {
    res.json({
      score,
      overallEvaluation,
      issuesCount: issues.length,
      issues
    });
  }, 800); // simulated latency
});

app.listen(PORT, () => {
  console.log(`MELDA mock backend running on port ${PORT}`);
});
