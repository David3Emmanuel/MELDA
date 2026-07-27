// MELDA Client Application Logic
// Communicates with Express Backend for waitlist & text analysis

const BACKEND_URL = 'http://localhost:3000';

// Sample Texts
const samples = {
  gender: `Alright guys, let's write out the new agenda. The chairman of the committee will lead this meeting so that we can organize our student volunteers.`,
  ableist: `It is crazy how these dumb guidelines are completely blind to the actual user experience! We need to make sure we don't have a crippled review process.`,
  complex: `The application of Universal Design for Learning (UDL) in higher education settings has been shown to improve engagement and learning outcomes across diverse student populations by providing multiple means of representation, action, expression, and engagement without compromising academic standards or expectations.`
};

// Initialize page elements
document.addEventListener('DOMContentLoaded', () => {
  // Initialize Lucide Icons
  if (typeof lucide !== 'undefined') {
    lucide.createIcons();
  }

  checkBackendStatus();
  setupEventListeners();
});

// Event Listeners setup
function setupEventListeners() {
  const materialInput = document.getElementById('materialInput');
  const charCountSpan = document.getElementById('charCount');
  const analyzeBtn = document.getElementById('analyzeBtn');
  const waitlistForm = document.getElementById('waitlistForm');

  // Input Character Counter
  materialInput.addEventListener('input', () => {
    const len = materialInput.value.length;
    charCountSpan.textContent = `${len} character${len === 1 ? '' : 's'}`;
  });

  // Trigger Analysis
  analyzeBtn.addEventListener('click', analyzeContent);

  // Submit Waitlist Form
  waitlistForm.addEventListener('submit', handleWaitlistSubmit);
}

// Check Backend Status (Health Check)
async function checkBackendStatus() {
  const statusContainer = document.getElementById('backendStatus');
  const indicator = statusContainer.querySelector('.status-indicator');
  const text = statusContainer.querySelector('.status-text');

  try {
    const response = await fetch(`${BACKEND_URL}/api/health`);
    if (response.ok) {
      indicator.className = 'status-indicator online';
      text.textContent = 'Server Online';
    } else {
      throw new Error('Server returned error status');
    }
  } catch (error) {
    console.warn('Backend server is offline or unreachable. Running in local-only demo mode.');
    indicator.className = 'status-indicator offline';
    text.textContent = 'Demo Mode (Offline)';
  }
}

// Load Sample Text
function loadSample(key) {
  const materialInput = document.getElementById('materialInput');
  if (samples[key]) {
    materialInput.value = samples[key];
    // Trigger input event to update char count
    materialInput.dispatchEvent(new Event('input'));
  }
}

// Analyze Content Action
async function analyzeContent() {
  const text = document.getElementById('materialInput').value;
  
  if (!text || text.trim() === '') {
    showToast('Please type or select sample text to analyze.', 'error');
    return;
  }

  const placeholder = document.getElementById('resultPlaceholder');
  const loading = document.getElementById('resultLoading');
  const content = document.getElementById('resultContent');

  // Show loading state
  placeholder.classList.add('hidden');
  content.classList.add('hidden');
  loading.classList.remove('hidden');

  try {
    let resultData;
    
    // Attempt backend fetch
    try {
      const response = await fetch(`${BACKEND_URL}/api/analyze`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ text })
      });
      
      if (!response.ok) {
        const errorData = await response.json();
        throw new Error(errorData.error || 'Server error during analysis');
      }
      resultData = await response.json();
    } catch (apiError) {
      console.warn('Analysis API request failed. Falling back to local offline analysis.', apiError);
      resultData = simulateOfflineAnalysis(text);
    }

    renderResults(resultData);

  } catch (error) {
    console.error('Analysis failed:', error);
    showToast('Failed to perform analysis. Please try again.', 'error');
    placeholder.classList.remove('hidden');
    loading.classList.add('hidden');
  }
}

// Local Analysis Fallback if Backend is not running
function simulateOfflineAnalysis(text) {
  const issues = [];
  const lowercaseText = text.toLowerCase();

  if (lowercaseText.includes('guys') || lowercaseText.includes('mankind') || lowercaseText.includes('chairman')) {
    issues.push({
      category: 'Inclusivity',
      type: 'Gendered Language',
      severity: 'medium',
      message: 'Consider using gender-neutral alternatives to promote a welcoming classroom environment.',
      details: 'Detected terms like "guys" or "chairman".',
      suggestion: 'Replace with "everyone", "students", "team", "humanity", or "chairperson".'
    });
  }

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

  let score = 100 - (issues.length * 15);
  if (score < 40) score = 40;

  let overallEvaluation = 'Your content is excellent! Very inclusive and accessible.';
  if (score < 90 && score >= 75) {
    overallEvaluation = 'Good draft. Making a few quick adjustments will significantly improve accessibility.';
  } else if (score < 75) {
    overallEvaluation = 'Some potential barriers detected. We recommend addressing the flagged issues to ensure all students can engage fully.';
  }

  return {
    score,
    overallEvaluation,
    issuesCount: issues.length,
    issues
  };
}

// Render Results to UI
function renderResults(data) {
  const loading = document.getElementById('resultLoading');
  const content = document.getElementById('resultContent');
  
  const scoreNumber = document.getElementById('scoreNumber');
  const summaryHeading = document.getElementById('summaryHeading');
  const summaryParagraph = document.getElementById('summaryParagraph');
  const issuesList = document.getElementById('issuesList');

  // Populate basic text info
  scoreNumber.textContent = data.score;
  summaryHeading.textContent = data.issuesCount === 0 ? 'Excellent Work!' : `Found ${data.issuesCount} refinement suggestion${data.issuesCount === 1 ? '' : 's'}`;
  summaryParagraph.textContent = data.overallEvaluation;

  // Clear previous list
  issuesList.innerHTML = '';

  if (data.issuesCount === 0) {
    issuesList.innerHTML = `
      <div class="issue-item severity-low" style="border-left-color: var(--color-teal);">
        <div class="issue-header">
          <span class="issue-title" style="color: var(--color-teal);"><i data-lucide="check" class="icon-inline"></i> Access Friendly</span>
          <span class="issue-badge" style="color: var(--color-teal); background: rgba(16, 185, 129, 0.1);">Clear</span>
        </div>
        <p class="issue-desc">We couldn't detect any common ableist, gendered, or complex reading barriers in this text snippet. Great job!</p>
      </div>
    `;
  } else {
    data.issues.forEach(issue => {
      const item = document.createElement('div');
      item.className = `issue-item severity-${issue.severity}`;
      
      let severityIcon = 'alert-circle';
      if (issue.severity === 'high') severityIcon = 'shield-alert';
      else if (issue.severity === 'medium') severityIcon = 'alert-triangle';

      item.innerHTML = `
        <div class="issue-header">
          <span class="issue-title"><i data-lucide="${severityIcon}" class="icon-inline"></i> ${issue.type}</span>
          <span class="issue-badge">${issue.severity} priority</span>
        </div>
        <p class="issue-desc">${issue.message}</p>
        <div class="issue-suggestion">
          <strong>Recommendation:</strong> ${issue.suggestion}
        </div>
      `;
      issuesList.appendChild(item);
    });
  }

  // Hide loading and show content
  loading.classList.add('hidden');
  content.classList.remove('hidden');

  // Re-run Lucide on new dynamic nodes
  if (typeof lucide !== 'undefined') {
    lucide.createIcons();
  }
}

// Handle Waitlist Submit Action
async function handleWaitlistSubmit(e) {
  e.preventDefault();
  
  const name = document.getElementById('userName').value;
  const email = document.getElementById('userEmail').value;
  const roleSelect = document.getElementById('userRole');
  const role = roleSelect.options[roleSelect.selectedIndex].text;

  const submitButton = e.target.querySelector('button[type="submit"]');
  const originalBtnText = submitButton.textContent;
  
  submitButton.disabled = true;
  submitButton.textContent = 'Registering...';

  try {
    // Attempt backend registration
    let success = false;
    let message = '';
    
    try {
      const response = await fetch(`${BACKEND_URL}/api/waitlist`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ name, email, role })
      });
      
      const resData = await response.json();
      
      if (response.ok) {
        success = true;
        message = resData.message;
      } else {
        throw new Error(resData.error || 'Server error registering waitlist');
      }
    } catch (apiError) {
      console.warn('Backend offline or error. Simulating successful waitlist signup.', apiError);
      // Simulate success offline to make it run smoothly
      success = true;
      message = 'Registered successfully! (Demo Mode - Saved locally in browser)';
      saveWaitlistLocally(name, email, role);
    }

    if (success) {
      showToast(message, 'success');
      e.target.reset();
    }
  } catch (err) {
    console.error('Waitlist submission failed:', err);
    showToast(err.message || 'Unable to join waitlist. Please check details and try again.', 'error');
  } finally {
    submitButton.disabled = false;
    submitButton.textContent = originalBtnText;
  }
}

// Helper to save signup locally if API offline
function saveWaitlistLocally(name, email, role) {
  try {
    const list = JSON.parse(localStorage.getItem('melda_waitlist') || '[]');
    list.push({ name, email, role, date: new Date().toISOString() });
    localStorage.setItem('melda_waitlist', JSON.stringify(list));
  } catch (e) {
    console.error('LocalStorage write failed:', e);
  }
}

// Show Custom Toast Banner
function showToast(message, type = 'info') {
  const toast = document.getElementById('toast');
  const toastMsg = document.getElementById('toastMessage');
  const toastIcon = document.getElementById('toastIcon');

  toastMsg.textContent = message;
  toast.className = `toast ${type}`;
  
  // Set Icon
  if (type === 'success') {
    toastIcon.setAttribute('data-lucide', 'check-circle');
  } else if (type === 'error') {
    toastIcon.setAttribute('data-lucide', 'alert-circle');
  } else {
    toastIcon.setAttribute('data-lucide', 'info');
  }

  if (typeof lucide !== 'undefined') {
    lucide.createIcons();
  }

  toast.classList.remove('hidden');

  // Clear previous timer if any
  if (window.toastTimeout) {
    clearTimeout(window.toastTimeout);
  }

  window.toastTimeout = setTimeout(() => {
    toast.classList.add('hidden');
  }, 4000);
}
