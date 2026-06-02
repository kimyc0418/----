import React, { useState, useEffect, useRef } from 'react';
import Dropdown from './components/Dropdown';
import InputField from './components/InputField';
import TextArea from './components/TextArea';
import WarningText from './components/WarningText';
import BottomBar from './components/BottomBar';
import Button from './components/Button';
import { defaultSituations } from './data/situations';
import { analyzeTextClient } from './utils/analyzer';
import { supabase } from './supabase';

// Helper for polite endings mapping
const POLITE_ENDINGS_MAP = {
  '했어': '했습니다',
  '갔어': '갔습니다',
  '먹었어': '먹었습니다',
  '했다': '했습니다',
  '갔다': '갔습니다',
  '부탁해': '부탁드립니다',
  '수고해': '수고 많으십니다',
  '맞아': '맞습니다',
  '아니야': '아닙니다',
  '이야': '입니다',
  '거야': '것입니다',
  '있어': '있습니다',
  '없어': '없습니다',
  '해라': '해주시기 바랍니다',
  '지': '습니다',
  '네': '습니다/드립니다',
};

const CUSHION_WORDS = [
  '바쁘신 와중에',
  '번거롭게 해드려 죄송합니다',
  '실례가 되지 않는다면',
  '가능하실 때',
  '시간 되실 때',
  '혹시 괜찮으시다면',
  '검토 부탁드립니다',
  '확인 부탁드립니다',
  '양해 부탁드립니다',
  '감사합니다',
  '수고하셨습니다',
];

export default function App() {
  // Load situations from default + custom storage
  const [situations, setSituations] = useState(() => {
    const saved = localStorage.getItem('custom_situations');
    const parsed = saved ? JSON.parse(saved) : [];
    return [...defaultSituations, ...parsed];
  });

  const [selectedSitId, setSelectedSitId] = useState('');
  const [inputValues, setInputValues] = useState({});
  const [message, setMessage] = useState('');
  const [formality, setFormality] = useState('high'); // 'high' = 격식 높음, 'low' = 격식 보통
  const [isFavorite, setIsFavorite] = useState(false);
  const [issues, setIssues] = useState([]);
  const [isChecking, setIsChecking] = useState(false);
  const [isAiCorrecting, setIsAiCorrecting] = useState(false);
  const [aiCorrectedText, setAiCorrectedText] = useState('');
  const [aiError, setAiError] = useState('');

  // Modal State for custom situation creator
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [newSitName, setNewSitName] = useState('');
  const [newSitIcon, setNewSitIcon] = useState('💬');
  const [newSitFields, setNewSitFields] = useState('');
  const [newSitTemplateName, setNewSitTemplateName] = useState('');
  const [newSitTemplateBody, setNewSitTemplateBody] = useState('');
  const [newSitTemplateFormality, setNewSitTemplateFormality] = useState('high');

  // Textarea Ref for Cushion Word Insertion
  const textareaRef = useRef(null);
  const isLoadingFavoriteRef = useRef(false);

  // Navigation tab state for Step 1
  const [activeTab, setActiveTab] = useState('situation'); // 'situation' | 'favorites'

  // Favorites state loaded from local storage
  const [favorites, setFavorites] = useState(() => {
    const saved = localStorage.getItem('translator_favorites');
    return saved ? JSON.parse(saved) : [];
  });
  const [isFavModalOpen, setIsFavModalOpen] = useState(false);
  const [favoriteNameInput, setFavoriteNameInput] = useState('');

  // Preview Modal state
  const [isPreviewOpen, setIsPreviewOpen] = useState(false);
  const [previewPlatform, setPreviewPlatform] = useState('kakao'); // 'kakao' | 'sms' | 'line'

  // Custom Templates state matching Kotlin CustomTemplate schema
  const [customTemplates, setCustomTemplates] = useState(() => {
    const saved = localStorage.getItem('custom_templates');
    return saved ? JSON.parse(saved) : [];
  });
  const [isCustomTempModalOpen, setIsCustomTempModalOpen] = useState(false);
  const [customTempTitle, setCustomTempTitle] = useState('');
  const [customTempFormality, setCustomTempFormality] = useState('high');
  const [customTempContent, setCustomTempContent] = useState('');
  const [isGeneratingCustomTemp, setIsGeneratingCustomTemp] = useState(false);
  const [customTempError, setCustomTempError] = useState('');

  // 1. Get current selected situation
  const currentSituation = situations.find((s) => s.id === selectedSitId);
  const selectedCustomTemplate = customTemplates.find((t) => t.id === selectedSitId);

  const getPartnerName = () => {
    if (currentSituation) {
      return currentSituation.label.split('께')[0] || '받는 사람';
    }
    if (selectedCustomTemplate) {
      return '받는 사람';
    }
    return '받는 사람';
  };

  // 2. Load templates for current situation & formality
  const currentTemplates = currentSituation
    ? currentSituation.templates.filter((t) => t.formality === formality)
    : [];

  // Reset inputs and load custom template when selection changes
  useEffect(() => {
    if (isLoadingFavoriteRef.current) {
      isLoadingFavoriteRef.current = false;
      return;
    }
    if (currentSituation) {
      const initialInputs = {};
      currentSituation.requiredFields.forEach((field) => {
        initialInputs[field.key] = '';
      });
      setInputValues(initialInputs);
      setIssues([]);
    } else {
      setInputValues({});
      setIssues([]);
      const isCustomTemplate = customTemplates.find((t) => t.id === selectedSitId);
      if (isCustomTemplate) {
        setMessage(isCustomTemplate.content);
      }
    }
  }, [selectedSitId, customTemplates]);

  // 3. Debounced API and Local Checker for spelling & grammar
  useEffect(() => {
    if (!message) {
      setIssues([]);
      return;
    }

    setIsChecking(true);
    const delayDebounce = setTimeout(async () => {
      try {
        // Try calling the Express API
        const response = await fetch('http://localhost:5000/api/analyze', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ text: message, formality }),
        });
        
        if (response.ok) {
          const data = await response.json();
          setIssues(data.issues || []);
        } else {
          // API error fallback
          throw new Error('API failed');
        }
      } catch (err) {
        // Fall back to local client analyzer
        const clientIssues = analyzeTextClient(message, formality);
        setIssues(clientIssues);
      } finally {
        setIsChecking(false);
      }
    }, 450); // 450ms debounce

    return () => clearTimeout(delayDebounce);
  }, [message, formality]);

  // Auto-Save Draft to LocalStorage (NFR-03 support preview)
  useEffect(() => {
    if (selectedSitId || message || Object.keys(inputValues).length > 0) {
      const draft = { selectedSitId, inputValues, message, formality, isFavorite };
      localStorage.setItem('translator_draft', JSON.stringify(draft));
    }
  }, [selectedSitId, inputValues, message, formality, isFavorite]);

  // Restore Draft on mount
  useEffect(() => {
    const savedDraft = localStorage.getItem('translator_draft');
    if (savedDraft) {
      try {
        const draft = JSON.parse(savedDraft);
        if (draft.selectedSitId) {
          isLoadingFavoriteRef.current = true;
          setSelectedSitId(draft.selectedSitId);
        }
        if (draft.inputValues) setInputValues(draft.inputValues);
        if (draft.message) setMessage(draft.message);
        if (draft.formality) setFormality(draft.formality);
        if (draft.isFavorite !== undefined) setIsFavorite(draft.isFavorite);
      } catch (e) {
        console.error('Failed to restore draft:', e);
      }
    }
  }, []);

  // Determine if the current form state matches any favorite
  useEffect(() => {
    const isCurrentStateFavorite = favorites.some(
      (f) => f.selectedSitId === selectedSitId && f.message === message
    );
    setIsFavorite(isCurrentStateFavorite);
  }, [selectedSitId, message, favorites]);

  // Supabase sync on mount
  useEffect(() => {
    const fetchSupabaseFavorites = async () => {
      try {
        if (!supabase || !supabase.supabaseUrl || supabase.supabaseUrl.includes('placeholder')) return;
        
        const { data, error } = await supabase
          .from('favorites')
          .select('*')
          .order('timestamp', { ascending: false });
        
        if (error) throw error;
        if (data && data.length > 0) {
          const localSaved = localStorage.getItem('translator_favorites');
          const localParsed = localSaved ? JSON.parse(localSaved) : [];
          
          const merged = [...data];
          localParsed.forEach(localItem => {
            if (!merged.some(dbItem => dbItem.id === localItem.id)) {
              merged.push(localItem);
            }
          });
          
          setFavorites(merged);
          localStorage.setItem('translator_favorites', JSON.stringify(merged));
        }
      } catch (err) {
        console.warn('Supabase fetch failed, using local storage only:', err.message);
      }
    };
    fetchSupabaseFavorites();
  }, []);

  const syncAddFavoriteToSupabase = async (newFav) => {
    try {
      if (!supabase || !supabase.supabaseUrl || supabase.supabaseUrl.includes('placeholder')) return;
      
      const { error } = await supabase
        .from('favorites')
        .insert([newFav]);
      if (error) throw error;
    } catch (err) {
      console.warn('Supabase insert failed, saved locally:', err.message);
    }
  };

  const syncDeleteFavoriteWithSupabase = async (id) => {
    try {
      if (!supabase || !supabase.supabaseUrl || supabase.supabaseUrl.includes('placeholder')) return;
      
      const { error } = await supabase
        .from('favorites')
        .delete()
        .eq('id', id);
      if (error) throw error;
    } catch (err) {
      console.warn('Supabase delete failed, deleted locally:', err.message);
    }
  };

  // Dropdown list handler (appends a special option to add new situation)
  const dropdownOptions = [
    ...situations.map((s) => ({ value: s.id, label: s.label, icon: s.icon })),
    ...customTemplates.map((t) => ({ value: t.id, label: t.title, icon: '✨' })),
    { value: 'ADD_NEW_TRIGGER', label: '+ 직접 상황 추가하기', icon: '📝' },
    { value: 'ADD_CUSTOM_TEMPLATE_TRIGGER', label: '+ AI로 커스텀 템플릿 생성', icon: '✨' },
  ];

  const handleDropdownChange = (val) => {
    if (val === 'ADD_NEW_TRIGGER') {
      setIsModalOpen(true);
    } else if (val === 'ADD_CUSTOM_TEMPLATE_TRIGGER') {
      setIsCustomTempModalOpen(true);
    } else {
      setSelectedSitId(val);
    }
  };

  const handleDeleteCustomTemplate = (id) => {
    if (window.confirm('이 커스텀 템플릿을 삭제하시겠습니까?')) {
      const updated = customTemplates.filter((t) => t.id !== id);
      setCustomTemplates(updated);
      localStorage.setItem('custom_templates', JSON.stringify(updated));
      setSelectedSitId('');
      setMessage('');
    }
  };

  const handleGenerateCustomTemplateAI = async () => {
    if (!customTempTitle.trim()) {
      alert('템플릿 주제/제목을 먼저 입력해 주세요.');
      return;
    }
    setIsGeneratingCustomTemp(true);
    setCustomTempContent('');
    setCustomTempError('');
    try {
      const response = await fetch('http://localhost:5000/api/ai-generate-template', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ title: customTempTitle, formality: customTempFormality }),
      });
      const data = await response.json();
      if (!response.ok) {
        if (data.error === 'AI_KEY_NOT_SET') {
          setCustomTempError('🔑 Gemini API 키가 설정되지 않았습니다. backend/.env 파일에서 GEMINI_API_KEY를 입력해 주세요.');
        } else {
          setCustomTempError(data.message || '템플릿 생성 중 오류가 발생했습니다.');
        }
      } else {
        setCustomTempContent(data.content);
      }
    } catch (err) {
      setCustomTempError('서버에 연결할 수 없습니다. 백엔드 서버가 실행 중인지 확인해 주세요.');
    } finally {
      setIsGeneratingCustomTemp(false);
    }
  };

  const handleAddCustomTemplate = (e) => {
    e.preventDefault();
    if (!customTempTitle.trim() || !customTempContent.trim()) {
      alert('템플릿 제목과 본문은 필수 항목입니다.');
      return;
    }

    const newTemplate = {
      id: `custom_temp_${Date.now()}`,
      title: customTempTitle.trim(),
      content: customTempContent,
      isCustom: true
    };

    const updatedTemplates = [...customTemplates, newTemplate];
    setCustomTemplates(updatedTemplates);
    localStorage.setItem('custom_templates', JSON.stringify(updatedTemplates));

    // Automatically select the newly created template
    setSelectedSitId(newTemplate.id);

    // Reset and close
    setCustomTempTitle('');
    setCustomTempContent('');
    setCustomTempFormality('high');
    setIsCustomTempModalOpen(false);
  };

  const handleInputChange = (key, value) => {
    setInputValues((prev) => ({
      ...prev,
      [key]: value,
    }));
  };

  // Get warning notification for missing values
  const getWarningMessage = () => {
    if (!currentSituation) return '';
    const missing = [];
    currentSituation.requiredFields.forEach((field) => {
      if (!inputValues[field.key] || !inputValues[field.key].trim()) {
        missing.push(field.label);
      }
    });

    if (missing.length > 0) {
      return `ⓘ 미입력: ${missing.join(', ')}`;
    }
    return '';
  };

  // Populate templates & substitute variables
  const handleSelectTemplate = (template) => {
    let replacedBody = template.body;
    currentSituation.requiredFields.forEach((field) => {
      const val = inputValues[field.key] ? inputValues[field.key].trim() : '';
      replacedBody = replacedBody.replaceAll(`{${field.key}}`, val || `{${field.label}}`);
    });
    setMessage(replacedBody);
  };

  // Modal custom situation submission
  const handleAddSituation = (e) => {
    e.preventDefault();
    if (!newSitName.trim() || !newSitTemplateBody.trim()) {
      alert('상황 이름과 템플릿 본문은 필수 항목입니다.');
      return;
    }

    // Parse comma-separated fields
    const parsedFields = newSitFields
      .split(',')
      .map((f) => f.trim())
      .filter((f) => f.length > 0)
      .map((f, index) => ({
        key: `custom_field_${index}_${Date.now()}`,
        label: f,
        placeholder: `예: ${f} 정보 입력`,
      }));

    if (parsedFields.length === 0) {
      parsedFields.push({ key: 'name', label: '성함', placeholder: '예: 홍길동' });
    }

    const newSituationId = `custom_sit_${Date.now()}`;
    const newSitObject = {
      id: newSituationId,
      label: newSitName,
      icon: newSitIcon,
      requiredFields: parsedFields,
      templates: [
        {
          id: `custom_temp_${Date.now()}`,
          name: newSitTemplateName || `${newSitName} 기본 템플릿`,
          formality: newSitTemplateFormality,
          body: newSitTemplateBody,
        },
      ],
    };

    const updatedCustoms = [...situations.filter(s => s.id.startsWith('custom_sit_')), newSitObject];
    localStorage.setItem('custom_situations', JSON.stringify(updatedCustoms));
    
    setSituations([...defaultSituations, ...updatedCustoms]);
    setSelectedSitId(newSituationId);

    // Reset Form
    setNewSitName('');
    setNewSitIcon('💬');
    setNewSitFields('');
    setNewSitTemplateName('');
    setNewSitTemplateBody('');
    setNewSitTemplateFormality('high');
    setIsModalOpen(false);
  };

  // Automatic issue correction handler
  const handleFixIssue = (issue) => {
    let targetSuggestion = issue.suggestion;
    
    if (targetSuggestion === '격식체 종결어미 사용') {
      const matchedVerb = issue.original;
      targetSuggestion = POLITE_ENDINGS_MAP[matchedVerb] || (matchedVerb + '습니다');
    }

    let targetIndex = message.indexOf(issue.original);
    if (targetIndex === -1) {
      targetIndex = issue.index;
    }

    if (targetIndex !== -1) {
      const updatedText =
        message.substring(0, targetIndex) +
        targetSuggestion +
        message.substring(targetIndex + issue.original.length);
      setMessage(updatedText);
    }
  };

  // Favorites Actions
  const handleFavoriteToggle = () => {
    if (!message.trim()) {
      alert('즐겨찾기에 저장할 메시지가 없습니다.');
      return;
    }

    if (isFavorite) {
      const existing = favorites.find(
        (f) => f.selectedSitId === selectedSitId && f.message === message
      );
      if (existing) {
        handleDeleteFavorite(existing.id);
      }
      setIsFavorite(false);
    } else {
      const sit = situations.find((s) => s.id === selectedSitId);
      const defaultFavName = sit 
        ? `${sit.label} (${new Date().toLocaleDateString()})` 
        : `직접 작성 메시지 (${new Date().toLocaleDateString()})`;
      
      setFavoriteNameInput(defaultFavName);
      setIsFavModalOpen(true);
    }
  };

  const handleSaveFavorite = (e) => {
    e.preventDefault();
    if (!favoriteNameInput.trim()) {
      alert('즐겨찾기 이름을 입력해 주세요.');
      return;
    }

    const newFav = {
      id: `fav_${Date.now()}`,
      name: favoriteNameInput.trim(),
      selectedSitId,
      inputValues,
      formality,
      message,
      timestamp: Date.now(),
    };

    const updated = [newFav, ...favorites];
    setFavorites(updated);
    localStorage.setItem('translator_favorites', JSON.stringify(updated));
    setIsFavorite(true);
    setIsFavModalOpen(false);

    syncAddFavoriteToSupabase(newFav);
  };

  const handleDeleteFavorite = (id) => {
    const updated = favorites.filter((f) => f.id !== id);
    setFavorites(updated);
    localStorage.setItem('translator_favorites', JSON.stringify(updated));
    
    syncDeleteFavoriteWithSupabase(id);
  };

  const handleLoadFavorite = (fav) => {
    if (selectedSitId === fav.selectedSitId) {
      setInputValues(fav.inputValues || {});
      setFormality(fav.formality || 'high');
      setMessage(fav.message || '');
      setIsFavorite(true);
      setActiveTab('situation');
    } else {
      isLoadingFavoriteRef.current = true;
      setSelectedSitId(fav.selectedSitId);
      setInputValues(fav.inputValues || {});
      setFormality(fav.formality || 'high');
      setMessage(fav.message || '');
      setIsFavorite(true);
      setActiveTab('situation');
    }
  };

  // Preview Modal Trigger
  const handlePreview = () => {
    setIsPreviewOpen(true);
  };

  const handleCopy = async () => {
    if (!message) {
      alert('복사할 메시지가 없습니다.');
      return;
    }
    try {
      await navigator.clipboard.writeText(message);
    } catch (err) {
      const textarea = document.createElement('textarea');
      textarea.value = message;
      document.body.appendChild(textarea);
      textarea.select();
      document.execCommand('copy');
      document.body.removeChild(textarea);
    }
  };

  // AI Correction handler
  const handleAiCorrect = async () => {
    if (!message.trim()) {
      alert('교정할 메시지를 먼저 작성해 주세요.');
      return;
    }
    setIsAiCorrecting(true);
    setAiCorrectedText('');
    setAiError('');
    try {
      const response = await fetch('http://localhost:5000/api/ai-correct', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ text: message, formality }),
      });
      const data = await response.json();
      if (!response.ok) {
        if (data.error === 'AI_KEY_NOT_SET') {
          setAiError('🔑 Gemini API 키가 설정되지 않았습니다. backend/.env 파일에서 GEMINI_API_KEY를 입력해 주세요.');
        } else {
          setAiError(data.message || 'AI 교정 중 오류가 발생했습니다.');
        }
      } else {
        setAiCorrectedText(data.corrected);
      }
    } catch (err) {
      setAiError('서버에 연결할 수 없습니다. 백엔드 서버가 실행 중인지 확인해 주세요.');
    } finally {
      setIsAiCorrecting(false);
    }
  };

  const handleApplyAiCorrection = () => {
    if (aiCorrectedText) {
      setMessage(aiCorrectedText);
      setAiCorrectedText('');
      setAiError('');
    }
  };

  // Cushion word insertion handler
  const handleInsertCushion = (word) => {
    const textarea = textareaRef.current;
    if (!textarea) {
      setMessage((prev) => (prev ? prev + ' ' + word : word));
      return;
    }

    const start = textarea.selectionStart;
    const end = textarea.selectionEnd;
    const currentText = textarea.value;

    let leftSpace = '';
    let rightSpace = '';

    if (start > 0 && currentText[start - 1] !== ' ' && currentText[start - 1] !== '\n') {
      leftSpace = ' ';
    }
    if (end < currentText.length && currentText[end] !== ' ' && currentText[end] !== '\n') {
      rightSpace = ' ';
    }

    const newText =
      currentText.substring(0, start) +
      leftSpace +
      word +
      rightSpace +
      currentText.substring(end);

    setMessage(newText);

    const newCursorPos = start + leftSpace.length + word.length;
    setTimeout(() => {
      textarea.focus();
      textarea.setSelectionRange(newCursorPos, newCursorPos);
    }, 0);
  };

  return (
    <>
      <header className="app-header">
        <div className="app-logo">
          <span className="logo-emoji">🚀</span>
          <h1>말투 변환기</h1>
        </div>
        <p className="app-subtitle">격식 있고 센스 있는 메시지 작성 도우미</p>
      </header>

      <main className="app-main">
        {/* Step 1: 상황 선택 및 즐겨찾기 탭 */}
        <section className="step-section">
          <div className="step-tabs">
            <button
              type="button"
              className={`tab-btn ${activeTab === 'situation' ? 'active' : ''}`}
              onClick={() => setActiveTab('situation')}
            >
              💬 상황 선택
            </button>
            <button
              type="button"
              className={`tab-btn ${activeTab === 'favorites' ? 'active' : ''}`}
              onClick={() => setActiveTab('favorites')}
            >
              ⭐ 즐겨찾기 불러오기
            </button>
          </div>

          {activeTab === 'situation' ? (
            <>
              <div className="step-header" style={{ marginTop: '8px' }}>
                <span className="step-title">
                  Step 1. 발송 상황 선택
                  {selectedCustomTemplate && (
                    <span className="template-badge template-badge-high" style={{ marginLeft: '8px', display: 'inline-flex', alignItems: 'center' }}>
                      커스텀
                    </span>
                  )}
                </span>
                {selectedCustomTemplate && (
                  <button
                    type="button"
                    className="delete-custom-template-btn"
                    onClick={() => handleDeleteCustomTemplate(selectedSitId)}
                    title="커스텀 템플릿 삭제"
                    style={{
                      background: 'none',
                      border: 'none',
                      color: 'var(--danger-color)',
                      cursor: 'pointer',
                      fontSize: '0.85rem',
                      display: 'flex',
                      alignItems: 'center',
                      gap: '4px',
                      padding: '4px 8px',
                      borderRadius: 'var(--border-radius-sm)',
                      transition: 'var(--transition)'
                    }}
                  >
                    <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                      <polyline points="3 6 5 6 21 6"></polyline>
                      <path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2"></path>
                    </svg>
                    템플릿 삭제
                  </button>
                )}
              </div>
              <Dropdown
                options={dropdownOptions}
                value={selectedSitId}
                onChange={handleDropdownChange}
                placeholder="어떤 상황에서 보내시나요?"
              />
            </>
          ) : (
            <div className="favorites-list">
              {favorites.length === 0 ? (
                <p className="no-favorites">
                  저장된 즐겨찾기가 없습니다. 작성란 입력 후 하단의 ⭐ 버튼을 클릭해 자주 쓰는 메시지를 즐겨찾기에 추가해 보세요!
                </p>
              ) : (
                <div className="favorite-cards-grid">
                  {favorites.map((fav) => {
                    const sit = situations.find((s) => s.id === fav.selectedSitId) || customTemplates.find((t) => t.id === fav.selectedSitId);
                    const icon = sit ? (sit.icon || '✨') : '💬';
                    return (
                      <div key={fav.id} className="favorite-card">
                        <div className="favorite-card-body" onClick={() => handleLoadFavorite(fav)}>
                          <div className="favorite-card-title-row">
                            <span className="favorite-card-icon">{icon}</span>
                            <span className="favorite-card-name">{fav.name}</span>
                            <span className={`template-badge ${fav.formality === 'high' ? 'template-badge-high' : 'template-badge-low'}`}>
                              {fav.formality === 'high' ? '격식 높음' : '격식 보통'}
                            </span>
                          </div>
                          <p className="favorite-card-message">{fav.message}</p>
                          <span className="favorite-card-date">{new Date(fav.timestamp).toLocaleDateString()}</span>
                        </div>
                        <button
                          type="button"
                          className="favorite-delete-btn"
                          onClick={(e) => {
                            e.stopPropagation();
                            handleDeleteFavorite(fav.id);
                          }}
                          title="삭제"
                        >
                          <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                            <polyline points="3 6 5 6 21 6"></polyline>
                            <path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2"></path>
                            <line x1="10" y1="11" x2="10" y2="17"></line>
                            <line x1="14" y1="11" x2="14" y2="17"></line>
                          </svg>
                        </button>
                      </div>
                    );
                  })}
                </div>
              )}
            </div>
          )}
        </section>

        {/* Step 2: 필수 정보 입력 */}
        {activeTab === 'situation' && currentSituation && (
          <section className="step-section">
            <div className="step-header">
              <span className="step-title">Step 2. 필수 정보 입력</span>
            </div>
            <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
              {currentSituation.requiredFields.map((field) => (
                <InputField
                  key={field.key}
                  label={field.label}
                  placeholder={field.placeholder}
                  value={inputValues[field.key] || ''}
                  onChange={(e) => handleInputChange(field.key, e.target.value)}
                  required
                />
              ))}
            </div>
            <WarningText message={getWarningMessage()} />
          </section>
        )}

        {activeTab === 'situation' && selectedCustomTemplate && (
          <section className="step-section" style={{ borderLeft: '4px solid var(--primary-color)' }}>
            <div className="step-header">
              <span className="step-title">Step 2. 필수 정보 입력</span>
            </div>
            <p style={{ fontSize: '0.825rem', color: 'var(--text-secondary)', margin: '4px 0', lineHeight: '1.5' }}>
              ✨ AI가 생성한 커스텀 템플릿입니다. 변수 입력란 없이 아래 4단계 본문 작성창에서 내용을 바로 자유롭게 수정하여 완성해 보세요.
            </p>
          </section>
        )}

        {/* Step 3: 템플릿 선택 (선택 사항) */}
        {activeTab === 'situation' && currentSituation && currentTemplates.length > 0 && (
          <section className="step-section">
            <div className="step-header">
              <span className="step-title">Step 3. 추천 템플릿 선택</span>
            </div>
            <div className="templates-list">
              {currentTemplates.map((template) => (
                <div
                  key={template.id}
                  className="template-card"
                  onClick={() => handleSelectTemplate(template)}
                >
                  <div className="template-card-header">
                    <span className="template-name">{template.name}</span>
                    <span
                      className={`template-badge ${
                        template.formality === 'high' ? 'template-badge-high' : 'template-badge-low'
                      }`}
                    >
                      {template.formality === 'high' ? '격식 높음' : '격식 보통'}
                    </span>
                  </div>
                  <p className="template-preview">{template.body}</p>
                </div>
              ))}
            </div>
          </section>
        )}

        {/* Step 4: 메시지 작성 및 편집 */}
        <section className="step-section">
          <div className="step-header">
            <span className="step-title">Step 4. 메시지 작성 및 맞춤 수정</span>
            
            {/* Formality Level Picker */}
            <div style={{ width: '120px' }}>
              <Dropdown
                options={[
                  { value: 'high', label: '격식 높음', icon: '👔' },
                  { value: 'low', label: '격식 보통', icon: '💬' },
                ]}
                value={formality}
                onChange={setFormality}
                placeholder="격식 선택"
              />
            </div>
          </div>

          <TextArea
            ref={textareaRef}
            placeholder="템플릿을 선택하거나 직접 내용을 작성하세요. 입력 시 격식 및 맞춤법 분석이 실행됩니다."
            value={message}
            onChange={(e) => setMessage(e.target.value)}
          />

          {/* AI Correction Button */}
          <button
            type="button"
            className={`ai-correct-btn ${isAiCorrecting ? 'loading' : ''}`}
            onClick={handleAiCorrect}
            disabled={isAiCorrecting || !message.trim()}
          >
            {isAiCorrecting ? (
              <><span className="ai-spinner"></span> AI 교정 중...</>
            ) : (
              <><span>✨</span> AI로 메시지 교정하기</>
            )}
          </button>

          {/* AI Correction Result */}
          {aiCorrectedText && (
            <div className="ai-result-box">
              <div className="ai-result-header">
                <span className="ai-result-title">✨ AI 교정 결과</span>
                <div className="ai-result-actions">
                  <button type="button" className="ai-apply-btn" onClick={handleApplyAiCorrection}>
                    적용하기
                  </button>
                  <button type="button" className="ai-dismiss-btn" onClick={() => setAiCorrectedText('')}>
                    <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                      <line x1="18" y1="6" x2="6" y2="18"></line>
                      <line x1="6" y1="6" x2="18" y2="18"></line>
                    </svg>
                  </button>
                </div>
              </div>
              <pre className="ai-result-text">{aiCorrectedText}</pre>
            </div>
          )}

          {/* AI Error */}
          {aiError && (
            <div className="ai-error-box">
              <span>⚠️ {aiError}</span>
              <button type="button" className="ai-dismiss-btn" onClick={() => setAiError('')}>
                <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                  <line x1="18" y1="6" x2="6" y2="18"></line>
                  <line x1="6" y1="6" x2="18" y2="18"></line>
                </svg>
              </button>
            </div>
          )}

          {/* Cushion Word Chips Area (FR-11) */}
          <div className="cushion-section">
            <span className="cushion-title">✨ 쿠션어 추천 (클릭 시 본문에 삽입)</span>
            <div className="cushion-chips">
              {CUSHION_WORDS.map((word) => (
                <button
                  key={word}
                  type="button"
                  className="cushion-chip"
                  onClick={() => handleInsertCushion(word)}
                >
                  {word}
                </button>
              ))}
            </div>
          </div>

          {/* Grammar & Formality Feedbacks */}
          {issues.length > 0 && (
            <div className="issues-list">
              <h4 style={{ fontSize: '0.85rem', fontWeight: 600, color: 'var(--text-secondary)', marginBottom: '4px' }}>
                💡 실시간 표현 교정 제안 ({issues.length}건)
              </h4>
              {issues.map((issue, idx) => (
                <div
                  key={idx}
                  className={`issue-card issue-card-${issue.type}`}
                >
                  <div className="issue-header">
                    <div className="issue-meta">
                      <span className={`issue-tag issue-tag-${issue.type}`}>
                        {issue.type === 'spelling' ? '맞춤법' : issue.type === 'slang' ? '비속어/신조어' : '격식 불일치'}
                      </span>
                    </div>
                  </div>
                  <p className="issue-desc">{issue.message}</p>
                  
                  <div className="issue-fix-row">
                    <div className="issue-change">
                      <span className="issue-original-text">"{issue.original}"</span>
                      <span className="issue-arrow">→</span>
                      <span className="issue-suggested-text">
                        "{issue.suggestion === '격식체 종결어미 사용' ? (POLITE_ENDINGS_MAP[issue.original] || '격식체 변경') : issue.suggestion}"
                      </span>
                    </div>
                    <button
                      type="button"
                      className="issue-fix-btn"
                      onClick={() => handleFixIssue(issue)}
                    >
                      자동 수정
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}

          {isChecking && (
            <p style={{ fontSize: '0.75rem', color: 'var(--text-light)', textAlign: 'right' }}>
              🔍 격식 및 오타 분석 중...
            </p>
          )}
        </section>
      </main>

      {/* Bottom Bar Controls */}
      <BottomBar
        isFavorite={isFavorite}
        onFavoriteToggle={handleFavoriteToggle}
        onPreview={handlePreview}
        onCopy={handleCopy}
      />

      {/* Modal - 직접 상황 추가하기 */}
      {isModalOpen && (
        <div className="modal-overlay">
          <form className="modal-content" onSubmit={handleAddSituation}>
            <div className="modal-header">
              <h3 className="modal-title">✨ 새로운 발송 상황 추가</h3>
              <button
                type="button"
                className="modal-close-btn"
                onClick={() => setIsModalOpen(false)}
              >
                <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                  <line x1="18" y1="6" x2="6" y2="18"></line>
                  <line x1="6" y1="6" x2="18" y2="18"></line>
                </svg>
              </button>
            </div>

            <div className="modal-body">
              <InputField
                label="상황 이름"
                placeholder="예: 선배님께 밥 약속 신청"
                value={newSitName}
                onChange={(e) => setNewSitName(e.target.value)}
                required
              />

              <div style={{ display: 'grid', gridTemplateColumns: '1fr 3fr', gap: '10px' }}>
                <Dropdown
                  label="이모지"
                  options={[
                    { value: '💬', label: '💬 말풍선' },
                    { value: '🍚', label: '🍚 밥약' },
                    { value: '🙋', label: '🙋 질문' },
                    { value: '🔥', label: '🔥 긴급' },
                    { value: '🎁', label: '🎁 감사' },
                  ]}
                  value={newSitIcon}
                  onChange={setNewSitIcon}
                />
                <InputField
                  label="필수 정보 항목"
                  placeholder="예: 선배 이름, 약속 날짜"
                  value={newSitFields}
                  onChange={(e) => setNewSitFields(e.target.value)}
                />
              </div>
              <p className="fields-helper-text">
                ※ 쉼표(,)로 구분하여 여러 개를 작성하세요. 비워두면 '성함'이 기본 지정됩니다.
              </p>

              <InputField
                label="템플릿 이름"
                placeholder="예: 공손한 밥약 제안"
                value={newSitTemplateName}
                onChange={(e) => setNewSitTemplateName(e.target.value)}
              />

              <Dropdown
                label="템플릿 격식 수준"
                options={[
                  { value: 'high', label: '격식 높음' },
                  { value: 'low', label: '격식 보통' },
                ]}
                value={newSitTemplateFormality}
                onChange={setNewSitTemplateFormality}
              />

              <TextArea
                label="템플릿 본문"
                placeholder="안녕하세요 선배님! {선배 이름} 선배님 번호가 맞는지요? 다름이 아니라 {약속 날짜}에 혹시 식사 가능하신 시간 조율이 가능할지 여쭤보고 싶습니다..."
                value={newSitTemplateBody}
                onChange={(e) => setNewSitTemplateBody(e.target.value)}
                required
              />
            </div>

            <div className="modal-footer">
              <Button
                variant="outline"
                type="button"
                onClick={() => setIsModalOpen(false)}
              >
                취소
              </Button>
              <Button variant="primary" type="submit">
                저장하기
              </Button>
            </div>
          </form>
        </div>
      )}

      {/* Modal - AI로 커스텀 템플릿 생성 */}
      {isCustomTempModalOpen && (
        <div className="modal-overlay">
          <form className="modal-content" onSubmit={handleAddCustomTemplate}>
            <div className="modal-header">
              <h3 className="modal-title">✨ AI 커스텀 템플릿 생성</h3>
              <button
                type="button"
                className="modal-close-btn"
                onClick={() => setIsCustomTempModalOpen(false)}
              >
                <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                  <line x1="18" y1="6" x2="6" y2="18"></line>
                  <line x1="6" y1="6" x2="18" y2="18"></line>
                </svg>
              </button>
            </div>

            <div className="modal-body">
              <InputField
                label="템플릿 주제/제목"
                placeholder="예: 알바 대타 구하기, 스터디 모집"
                value={customTempTitle}
                onChange={(e) => setCustomTempTitle(e.target.value)}
                required
              />

              <Dropdown
                label="원하는 격식 수준"
                options={[
                  { value: 'high', label: '격식 높음 (👔)' },
                  { value: 'low', label: '격식 보통 (💬)' },
                ]}
                value={customTempFormality}
                onChange={setCustomTempFormality}
              />

              <button
                type="button"
                className={`ai-correct-btn ${isGeneratingCustomTemp ? 'loading' : ''}`}
                onClick={handleGenerateCustomTemplateAI}
                disabled={isGeneratingCustomTemp || !customTempTitle.trim()}
                style={{ margin: '8px 0 16px 0', width: '100%', minHeight: '42px' }}
              >
                {isGeneratingCustomTemp ? (
                  <><span className="ai-spinner"></span> AI 템플릿 생성 중...</>
                ) : (
                  <><span>✨</span> AI로 템플릿 생성하기</>
                )}
              </button>

              {customTempError && (
                <div className="ai-error-box" style={{ marginBottom: '16px', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                  <span>⚠️ {customTempError}</span>
                  <button type="button" className="ai-dismiss-btn" onClick={() => setCustomTempError('')}>
                    <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                      <line x1="18" y1="6" x2="6" y2="18"></line>
                      <line x1="6" y1="6" x2="18" y2="18"></line>
                    </svg>
                  </button>
                </div>
              )}

              <TextArea
                label="생성된 템플릿 본문 (수정 가능)"
                placeholder="AI로 템플릿을 생성하거나 본문을 직접 작성해 주세요."
                value={customTempContent}
                onChange={(e) => setCustomTempContent(e.target.value)}
                required
                style={{ height: '180px' }}
              />
            </div>

            <div className="modal-footer">
              <Button
                variant="outline"
                type="button"
                onClick={() => setIsCustomTempModalOpen(false)}
              >
                취소
              </Button>
              <Button variant="primary" type="submit" disabled={!customTempContent.trim()}>
                저장하기
              </Button>
            </div>
          </form>
        </div>
      )}

      {/* Modal - 즐겨찾기 이름 지정 */}
      {isFavModalOpen && (
        <div className="modal-overlay">
          <form className="modal-content" onSubmit={handleSaveFavorite}>
            <div className="modal-header">
              <h3 className="modal-title">⭐ 즐겨찾기 추가</h3>
              <button
                type="button"
                className="modal-close-btn"
                onClick={() => setIsFavModalOpen(false)}
              >
                <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                  <line x1="18" y1="6" x2="6" y2="18"></line>
                  <line x1="6" y1="6" x2="18" y2="18"></line>
                </svg>
              </button>
            </div>
            <div className="modal-body">
              <InputField
                label="즐겨찾기 명칭"
                placeholder="예: 교수님 성적 피드백 요청"
                value={favoriteNameInput}
                onChange={(e) => setFavoriteNameInput(e.target.value)}
                required
              />
              <p className="fields-helper-text">
                나중에 식별하기 쉬운 이름을 적어주세요.
              </p>
            </div>
            <div className="modal-footer">
              <Button
                variant="outline"
                type="button"
                onClick={() => setIsFavModalOpen(false)}
              >
                취소
              </Button>
              <Button variant="primary" type="submit">
                저장하기
              </Button>
            </div>
          </form>
        </div>
      )}

      {/* Modal - UI 미리보기 */}
      {isPreviewOpen && (
        <div className="modal-overlay">
          <div className="modal-content preview-modal-content">
            <div className="modal-header">
              <h3 className="modal-title">📱 메시지 미리보기</h3>
              <button
                type="button"
                className="modal-close-btn"
                onClick={() => setIsPreviewOpen(false)}
              >
                <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                  <line x1="18" y1="6" x2="6" y2="18"></line>
                  <line x1="6" y1="6" x2="18" y2="18"></line>
                </svg>
              </button>
            </div>

            <div className="preview-platform-tabs">
              <button
                type="button"
                className={`platform-tab-btn tab-kakao ${previewPlatform === 'kakao' ? 'active' : ''}`}
                onClick={() => setPreviewPlatform('kakao')}
              >
                카카오톡
              </button>
              <button
                type="button"
                className={`platform-tab-btn tab-sms ${previewPlatform === 'sms' ? 'active' : ''}`}
                onClick={() => setPreviewPlatform('sms')}
              >
                문자(SMS)
              </button>
              <button
                type="button"
                className={`platform-tab-btn tab-line ${previewPlatform === 'line' ? 'active' : ''}`}
                onClick={() => setPreviewPlatform('line')}
              >
                라인
              </button>
            </div>

            <div className="device-container">
              <div className="device-screen">
                {previewPlatform === 'kakao' && (
                  <div className="chat-screen screen-kakao">
                    <div className="chat-header-kakao">
                      <span className="chat-partner-name">
                        {getPartnerName()}
                      </span>
                    </div>
                    <div className="chat-body-kakao">
                      <div className="chat-date-kakao">오늘</div>
                      <div className="bubble-wrapper bubble-right">
                        <div className="bubble bubble-kakao">
                          <pre className="bubble-text">{message || '작성된 메시지가 없습니다.'}</pre>
                        </div>
                        <span className="bubble-time">오전 10:45</span>
                      </div>
                    </div>
                  </div>
                )}

                {previewPlatform === 'sms' && (
                  <div className="chat-screen screen-sms">
                    <div className="chat-header-sms">
                      <span className="chat-partner-name">
                        {getPartnerName()}
                      </span>
                    </div>
                    <div className="chat-body-sms">
                      <div className="bubble-wrapper bubble-right">
                        <div className="bubble bubble-sms">
                          <pre className="bubble-text">{message || '작성된 메시지가 없습니다.'}</pre>
                        </div>
                        <span className="bubble-time-sms">읽음</span>
                      </div>
                    </div>
                  </div>
                )}

                {previewPlatform === 'line' && (
                  <div className="chat-screen screen-line">
                    <div className="chat-header-line">
                      <span className="chat-partner-name">
                        {getPartnerName()}
                      </span>
                    </div>
                    <div className="chat-body-line">
                      <div className="bubble-wrapper bubble-right">
                        <div className="bubble bubble-line">
                          <pre className="bubble-text">{message || '작성된 메시지가 없습니다.'}</pre>
                        </div>
                        <span className="bubble-time-line">10:45</span>
                      </div>
                    </div>
                  </div>
                )}
              </div>
            </div>
            
            <div className="modal-footer" style={{ marginTop: '4px' }}>
              <Button variant="primary" onClick={() => setIsPreviewOpen(false)} style={{ width: '100%' }}>
                닫기
              </Button>
            </div>
          </div>
        </div>
      )}
    </>
  );
}
