export const profile = {
  name: 'Abhishek Khale',
  email: 'khaleabhishek351@gmail.com',
  phone: '+91 9326280951',
  phoneHref: 'tel:+919326280951',
  linkedin: 'https://www.linkedin.com/in/abhishek-khale/',
  github: 'https://github.com/Abhilitcode',
  leetcode: 'https://leetcode.com/Khale_Abhishek01/',
};

const repo = (name: string) => `https://github.com/Abhilitcode/${name}`;

export const navLinks = [
  { label: 'Projects', href: '#projects' },
  { label: 'Experience', href: '#experience' },
  { label: 'Skills', href: '#skills' },
  { label: 'Education', href: '#education' },
  { label: 'Contact', href: '#contact' },
];

export const financialAgent = {
  demoUrl: 'https://smart-finance-hub.duckdns.org',
  repoUrl: repo('amazon-financial-agent'),
  facts: [
    { value: '834', label: 'automated tests passing, including two-user security tests' },
    { value: '28 of 30', label: 'agent evaluation cases passed on recorded traces' },
    { value: '16', label: 'row-level security policies keeping each user’s data private' },
    { value: '10', label: 'MCP tools the agent can choose from' },
  ],
  stack: ['Python', 'OpenAI', 'MCP', 'FastAPI', 'Streamlit', 'Supabase', 'PostgreSQL', 'Docker', 'AWS EC2', 'Nginx'],
};

/** by: who does the step. "code" is deterministic or validated, "model" is the LLM. */
export const kyc = {
  repoUrl: repo('video-kyc-ai-verification'),
  steps: [
    { by: 'code', name: 'Read the ID', detail: 'EasyOCR extracts name, date of birth and ID details, then validates them.' },
    { by: 'code', name: 'Match the face', detail: 'dlib compares the ID photo with the face in the video.' },
    { by: 'code', name: 'Check it’s live', detail: 'Blinks and lip movement are tracked. Extra faces are caught.' },
    { by: 'code', name: 'Find the policy', detail: 'Hybrid RAG weighs meaning 80% and keywords 20%.' },
    { by: 'model', name: 'Assess', detail: 'GPT-5-mini weighs the evidence against the policy text.' },
    { by: 'code', name: 'Validate', detail: 'Any answer without a valid decision, reason and action is rejected.' },
  ],
  outcomes: [
    { name: 'Pass', detail: 'All checks agree with the policy' },
    { name: 'Review', detail: 'Uncertain, so a person looks' },
    { name: 'Fail', detail: 'The policy’s fail conditions are met' },
  ],
  stack: ['Python', 'OpenAI', 'RAG', 'EasyOCR', 'dlib', 'OpenCV', 'AWS S3', 'CloudWatch', 'Streamlit'],
};

export interface Project {
  title: string;
  summary: string;
  result?: string;
  stack: string[];
  repoUrl?: string;
}

export const llmProjects: Project[] = [
  {
    title: 'TikerTalk',
    summary:
      'Ask about a stock in plain English. GPT picks one of five market-data functions backed by Yahoo Finance, so the answer comes from live data and not the model’s memory.',
    stack: ['Python', 'OpenAI', 'Function calling', 'Streamlit'],
    repoUrl: repo('TikerTalk-Real-Time-Stock-Insights'),
  },
  {
    title: 'Voice-powered PDF chatbot',
    summary:
      'Speak or type a question and get an answer from your own documents. FAISS finds the right passages and a LangChain conversation chain remembers what you asked before.',
    stack: ['Python', 'LangChain', 'FAISS', 'OpenAI embeddings', 'Speech recognition'],
    repoUrl: repo('Voice_Powered_PDF_Chatbot'),
  },
];

export const mlProjects: Project[] = [
  {
    title: 'Credit risk prediction',
    summary: 'Compared five models for loan default, then served the best one as a Dockerised app with CI/CD.',
    result: '87% accuracy',
    stack: ['XGBoost', 'scikit-learn', 'Docker', 'GitHub Actions'],
    repoUrl: repo('Credit_Risk_Prediction'),
  },
  {
    title: 'Term deposit forecasting',
    summary: 'Predicts which bank clients will subscribe after a phone campaign, so calls go to likelier customers.',
    result: '89% accuracy',
    stack: ['XGBoost', 'Streamlit', 'Docker', 'AWS EC2'],
    repoUrl: repo('Term-Deposit-Forecasting-in-Direct-Marketing'),
  },
  {
    title: 'IMDb review sentiment',
    summary: 'A bidirectional LSTM that reads film reviews, tuned with dropout and early stopping.',
    result: '89% accuracy',
    stack: ['TensorFlow', 'Keras', 'FastAPI', 'Docker'],
    repoUrl: repo('IMDB_Movie_Review_Sentiment_Analyzer'),
  },
  {
    title: 'Subscription propensity',
    summary: 'Hackathon project. Scores 10,500 streaming customers on how likely they are to go premium.',
    result: '79% accuracy',
    stack: ['Random Forest', 'scikit-learn', 'Pandas'],
    repoUrl: repo('Customer-Short-Term-Subscription-Propensity-Prediction'),
  },
  {
    title: 'LanguageBuddy',
    summary: 'Detects 19 languages and translates to English, with datasets I built for Marathi, Gujarati and Hindi.',
    result: '97% accuracy',
    stack: ['Naive Bayes', 'CountVectorizer', 'NLP'],
  },
  {
    title: 'Traffic light optimization',
    summary: 'Counts vehicles in recorded traffic video and estimates signal time. I co-authored the manuscript.',
    result: 'Research manuscript',
    stack: ['YOLOv8', 'OpenCV', 'Tkinter'],
    repoUrl: repo('Traffic_Light_Optimization'),
  },
  {
    title: 'Loan default prediction',
    summary: 'A machine learning model for predicting loan default risk.',
    stack: ['Python'],
  },
];

export const experience = [
  {
    company: 'DaveAI',
    role: 'Machine Learning Intern',
    period: 'September to November 2024',
    summary: 'Built the timing layer that lets an animated character speak and gesture in sync.',
    points: [
      'Developed a multilingual forced-alignment system for text-to-speech, matching text to audio to produce precise timestamps.',
      'Processed phonemes and romanised Arabic and Hindi with Farasa, Epitran and Uroman.',
      'Tested 50 Arabic and more than 30 Hindi sentences using word and character error rates.',
      'Wrote a gesture-selection algorithm for synchronised movement, with logging for traceability.',
    ],
  },
  {
    company: 'Tata Consultancy Services, for General Electric',
    role: 'Data Science Intern',
    period: 'January to May 2024',
    summary: 'Automated invoice checks that people had been doing by hand.',
    points: [
      'Compared Excel files with PDF invoices automatically using Python, PyPDF2, Tabula and Pandas.',
      'Handled 80% of complex invoices and cut manual verification time.',
      'Built a Streamlit interface so the team could see and use the results.',
    ],
  },
  {
    company: 'Amazon ML Summer School',
    role: 'Selected participant',
    period: 'September to October 2023',
    summary: 'Studied machine learning fundamentals, deep neural networks and probabilistic graphical models.',
    points: [],
  },
];

export const skillGroups = [
  {
    title: 'Generative AI',
    skills: ['LLMs', 'RAG', 'AI agents', 'Tool calling', 'Model Context Protocol', 'Fine-tuning with LoRA and QLoRA', 'LLM evaluation', 'Guardrails', 'Prompt engineering', 'LangChain', 'FAISS', 'Hugging Face'],
  },
  {
    title: 'Machine learning',
    skills: ['PyTorch', 'TensorFlow', 'Keras', 'scikit-learn', 'XGBoost', 'Transformers', 'LSTMs', 'NLP', 'OpenCV', 'Text-to-speech', 'Feature engineering'],
  },
  {
    title: 'Applications and data',
    skills: ['Python', 'SQL', 'FastAPI', 'Streamlit', 'REST APIs', 'Supabase', 'PostgreSQL', 'NumPy', 'Pandas', 'Matplotlib', 'Seaborn', 'Plotly'],
  },
  {
    title: 'Cloud and delivery',
    skills: ['Docker', 'AWS EC2', 'S3', 'IAM', 'CloudWatch', 'Nginx', 'GitHub Actions', 'Git'],
  },
];

export const certificates = [
  {
    title: 'Python for Data Science and Machine Learning Bootcamp',
    issuer: 'Udemy, 25 hours, December 2024',
    file: 'Data_science_certificate.pdf',
  },
  {
    title: 'Seven generative AI and data courses',
    issuer: 'AWS Training and LinkedIn Learning, 2024',
    file: 'Certifications.pdf',
  },
];
