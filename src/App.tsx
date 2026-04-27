/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect, useMemo } from 'react';
import { 
  Plus, 
  Search, 
  Trash2, 
  Tag as TagIcon, 
  Clock, 
  X, 
  ChevronRight,
  Hash,
  StickyNote
} from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';

type Note = {
  id: number;
  title: string;
  body: string;
  tags: string[];
  updatedAt: string;
};

const STORAGE_KEY = "mymemo.notes";

const INITIAL_NOTES: Note[] = [
  {
    id: 1,
    title: "시안 작업 가이드",
    body: "브랜드 아이덴티티를 유지하며 명확한 타이포그래피와 여백을 활용하세요. 컬러 팔레트는 브랜드 가이드 1.2 버전을 참조할 것.",
    tags: ["디자인", "가이드"],
    updatedAt: new Date().toISOString()
  },
  {
    id: 2,
    title: "읽어야 할 책 리스트",
    body: "1. 클린 코드 - 로버트 C. 마틴\n2. 디자인 에브리데이 - 도널드 노먼\n3. 생각의 탄생 - 로버트 루트번스타인",
    tags: ["독서", "자기개발"],
    updatedAt: new Date().toISOString()
  },
  {
    id: 3,
    title: "프로젝트 아이디어",
    body: "로컬 스토리지를 활용한 초경량 개인용 위키 앱. 마크다운 지원 및 태그 기반 자동 분류 기능 포함.",
    tags: ["업무", "개발"],
    updatedAt: new Date().toISOString()
  }
];

export default function App() {
  const [notes, setNotes] = useState<Note[]>([]);
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedTag, setSelectedTag] = useState<string | null>(null);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingNote, setEditingNote] = useState<Note | null>(null);

  // Form State
  const [formTitle, setFormTitle] = useState("");
  const [formBody, setFormBody] = useState("");
  const [formTags, setFormTags] = useState("");

  // Initialize
  useEffect(() => {
    const saved = localStorage.getItem(STORAGE_KEY);
    if (saved) {
      try {
        setNotes(JSON.parse(saved));
      } catch (e) {
        console.error("Failed to parse notes", e);
        setNotes(INITIAL_NOTES);
      }
    } else {
      setNotes(INITIAL_NOTES);
    }
  }, []);

  // Save changes
  useEffect(() => {
    if (notes.length > 0) {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(notes));
    }
  }, [notes]);

  const handleOpenModal = (note?: Note) => {
    if (note) {
      setEditingNote(note);
      setFormTitle(note.title);
      setFormBody(note.body);
      setFormTags(note.tags.join(", "));
    } else {
      setEditingNote(null);
      setFormTitle("");
      setFormBody("");
      setFormTags("");
    }
    setIsModalOpen(true);
  };

  const handleSave = () => {
    if (!formTitle.trim()) return;

    const tags = formTags
      .split(",")
      .map(t => t.trim())
      .filter(t => t !== "");

    const timestamp = new Date().toISOString();

    if (editingNote) {
      setNotes(prev => prev.map(n => 
        n.id === editingNote.id 
          ? { ...n, title: formTitle, body: formBody, tags, updatedAt: timestamp } 
          : n
      ));
    } else {
      const newNote: Note = {
        id: Date.now(),
        title: formTitle,
        body: formBody,
        tags,
        updatedAt: timestamp
      };
      setNotes(prev => [newNote, ...prev]);
    }
    setIsModalOpen(false);
  };

  const handleDelete = (id: number, e: React.MouseEvent) => {
    e.stopPropagation();
    if (window.confirm("정말 이 메모를 삭제하시겠습니까?")) {
      setNotes(prev => prev.filter(n => n.id !== id));
    }
  };

  const tagsWithCounts = useMemo(() => {
    const counts: Record<string, number> = {};
    notes.forEach(n => {
      n.tags.forEach(t => {
        counts[t] = (counts[t] || 0) + 1;
      });
    });
    return Object.entries(counts).sort((a, b) => b[1] - a[1]);
  }, [notes]);

  const filteredNotes = useMemo(() => {
    let result = notes;

    if (selectedTag) {
      result = result.filter(n => n.tags.includes(selectedTag));
    }

    if (searchQuery) {
      const q = searchQuery.toLowerCase();
      result = result.filter(n => 
        n.title.toLowerCase().includes(q) || 
        n.body.toLowerCase().includes(q) || 
        n.tags.some(t => t.toLowerCase().includes(q))
      );
    }

    return result.sort((a, b) => new Date(b.updatedAt).getTime() - new Date(a.updatedAt).getTime());
  }, [notes, selectedTag, searchQuery]);

  return (
    <div className="min-h-screen bg-[#F8F9FA] text-[#1A1A1A] font-sans">
      {/* Header */}
      <header className="sticky top-0 z-10 bg-white/80 backdrop-blur-md border-bottom border-gray-200">
        <div className="max-w-7xl mx-auto px-4 h-16 flex items-center justify-between gap-4">
          <div className="flex items-center gap-2">
            <div className="w-8 h-8 bg-black rounded-lg flex items-center justify-center">
              <StickyNote className="w-5 h-5 text-white" />
            </div>
            <h1 className="text-xl font-semibold tracking-tight hidden sm:block">MyMemo</h1>
          </div>

          <div className="flex-1 max-w-xl relative group">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400 group-focus-within:text-black transition-colors" />
            <input 
              type="text" 
              placeholder="제목, 내용, 태그로 검색..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full bg-gray-100 border-none rounded-full py-2 pl-10 pr-4 focus:ring-2 focus:ring-black focus:bg-white transition-all outline-none text-sm"
              id="search-input"
            />
          </div>

          <button 
            onClick={() => handleOpenModal()}
            className="flex items-center gap-2 bg-black text-white px-4 py-2 rounded-full hover:bg-gray-800 transition-colors text-sm font-medium whitespace-nowrap active:scale-95"
            id="new-memo-btn"
          >
            <Plus className="w-4 h-4" />
            <span className="hidden sm:inline">새 메모</span>
          </button>
        </div>
      </header>

      <div className="max-w-7xl mx-auto px-4 py-8 flex flex-col md:flex-row gap-8">
        {/* Sidebar */}
        <aside className="w-full md:w-64 flex-shrink-0">
          <div className="sticky top-24">
            <h2 className="text-xs font-bold text-gray-400 uppercase tracking-widest mb-4 px-2">태그 필터</h2>
            <nav className="space-y-1">
              <button 
                onClick={() => setSelectedTag(null)}
                className={`w-full flex items-center justify-between px-3 py-2 rounded-lg text-sm font-medium transition-colors ${!selectedTag ? 'bg-black text-white shadow-lg shadow-black/10' : 'hover:bg-gray-200 text-gray-600'}`}
              >
                <div className="flex items-center gap-3">
                  <Hash className="w-4 h-4 opacity-50" />
                  <span>전체</span>
                </div>
                <span className={`text-xs px-2 py-0.5 rounded-full ${!selectedTag ? 'bg-white/20' : 'bg-gray-200 text-gray-500'}`}>{notes.length}</span>
              </button>

              {tagsWithCounts.map(([tag, count]) => (
                <button 
                  key={tag}
                  onClick={() => setSelectedTag(tag)}
                  className={`w-full flex items-center justify-between px-3 py-2 rounded-lg text-sm font-medium transition-colors ${selectedTag === tag ? 'bg-black text-white shadow-lg shadow-black/10' : 'hover:bg-gray-200 text-gray-600'}`}
                >
                  <div className="flex items-center gap-3">
                    <TagIcon className="w-4 h-4 opacity-50" />
                    <span className="truncate">{tag}</span>
                  </div>
                  <span className={`text-xs px-2 py-0.5 rounded-full ${selectedTag === tag ? 'bg-white/20' : 'bg-gray-200 text-gray-500'}`}>{count}</span>
                </button>
              ))}
            </nav>
          </div>
        </aside>

        {/* Main Content */}
        <main className="flex-1">
          <div className="flex items-center justify-between mb-6">
            <div className="flex items-center gap-2 text-sm text-gray-500">
              <span className="font-medium text-black">{filteredNotes.length}</span>
              <span>개의 메모</span>
              {selectedTag && (
                <>
                  <ChevronRight className="w-3 h-3" />
                  <span className="bg-gray-200 px-2 py-0.5 rounded-full text-black text-xs font-semibold">{selectedTag}</span>
                  <button onClick={() => setSelectedTag(null)} className="hover:text-black transition-colors"><X className="w-3 h-3" /></button>
                </>
              )}
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6" id="notes-grid">
            <AnimatePresence mode="popLayout">
              {filteredNotes.map((note) => (
                <motion.div
                  key={note.id}
                  layout
                  initial={{ opacity: 0, scale: 0.9 }}
                  animate={{ opacity: 1, scale: 1 }}
                  exit={{ opacity: 0, scale: 0.9, transition: { duration: 0.2 } }}
                  whileHover={{ y: -4 }}
                  onClick={() => handleOpenModal(note)}
                  className="group relative bg-white border border-gray-100 rounded-2xl p-6 shadow-sm hover:shadow-xl transition-all cursor-pointer flex flex-col h-full ring-1 ring-black/0 hover:ring-black/5"
                  id={`note-${note.id}`}
                >
                  <button 
                    onClick={(e) => handleDelete(note.id, e)}
                    className="absolute top-4 right-4 p-2 bg-red-50 text-red-500 rounded-full opacity-0 group-hover:opacity-100 hover:bg-red-500 hover:text-white transition-all transform hover:rotate-12"
                    title="메모 삭제"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>

                  <h3 className="text-lg font-bold mb-3 pr-8 leading-tight line-clamp-2">{note.title}</h3>
                  <p className="text-gray-600 text-sm mb-4 flex-1 line-clamp-4 whitespace-pre-wrap">{note.body}</p>

                  <div className="flex flex-wrap gap-1.5 mb-4">
                    {note.tags.map(tag => (
                      <span key={tag} className="text-[10px] font-bold uppercase tracking-wider bg-gray-100 text-gray-500 px-2 py-0.5 rounded-md">
                        #{tag}
                      </span>
                    ))}
                  </div>

                  <div className="flex items-center gap-2 text-[10px] font-medium text-gray-400 mt-auto pt-4 border-t border-gray-50">
                    <Clock className="w-3 h-3" />
                    <span>{new Date(note.updatedAt).toLocaleDateString()}</span>
                  </div>
                </motion.div>
              ))}
            </AnimatePresence>
          </div>

          {filteredNotes.length === 0 && (
            <div className="flex flex-col items-center justify-center py-20 text-center">
              <div className="w-16 h-16 bg-gray-100 rounded-full flex items-center justify-center mb-4">
                <Search className="w-8 h-8 text-gray-300" />
              </div>
              <p className="text-gray-500 font-medium">검색 결과가 없습니다.</p>
              <button 
                onClick={() => {setSearchQuery(""); setSelectedTag(null);}}
                className="mt-2 text-sm text-black underline underline-offset-4 decoration-gray-300 hover:decoration-black transition-colors"
              >
                필터 초기화
              </button>
            </div>
          )}
        </main>
      </div>

      {/* Modal */}
      <AnimatePresence>
        {isModalOpen && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4 sm:p-6 overflow-hidden">
            <motion.div 
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setIsModalOpen(false)}
              className="absolute inset-0 bg-black/60 backdrop-blur-sm"
              id="modal-backdrop"
            />
            <motion.div 
              initial={{ opacity: 0, y: 20, scale: 0.95 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: 20, scale: 0.95 }}
              className="relative w-full max-w-2xl bg-white rounded-3xl overflow-hidden shadow-2xl flex flex-col max-h-[90vh]"
              id="modal-content"
              onClick={(e) => e.stopPropagation()}
            >
              <div className="p-6 border-b border-gray-100 flex items-center justify-between bg-gray-50/50">
                <h2 className="text-xl font-bold tracking-tight">
                  {editingNote ? "메모 수정" : "새 메모 작성"}
                </h2>
                <button 
                  onClick={() => setIsModalOpen(false)}
                  className="p-2 hover:bg-gray-200 rounded-full transition-colors"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>

              <div className="flex-1 overflow-y-auto p-6 space-y-6">
                <div>
                  <label className="block text-xs font-bold text-gray-400 uppercase tracking-widest mb-2 px-1">제목</label>
                  <input 
                    type="text" 
                    placeholder="인상적인 제목을 지어주세요"
                    value={formTitle}
                    onChange={(e) => setFormTitle(e.target.value)}
                    className="w-full text-2xl font-bold border-none p-2 focus:ring-0 outline-none placeholder:text-gray-300"
                    autoFocus
                    id="form-title"
                  />
                </div>

                <div>
                  <label className="block text-xs font-bold text-gray-400 uppercase tracking-widest mb-2 px-1">본문</label>
                  <textarea 
                    placeholder="생각을 기록해보세요..."
                    value={formBody}
                    onChange={(e) => setFormBody(e.target.value)}
                    className="w-full h-64 border-none p-2 focus:ring-0 outline-none resize-none text-gray-700 leading-relaxed placeholder:text-gray-300"
                    id="form-body"
                  />
                </div>

                <div className="bg-gray-50 p-4 rounded-2xl">
                  <div className="flex items-center gap-2 mb-2">
                    <TagIcon className="w-3.5 h-3.5 text-gray-400" />
                    <label className="text-xs font-bold text-gray-400 uppercase tracking-widest">태그</label>
                  </div>
                  <input 
                    type="text" 
                    placeholder="쉼표(,)로 구분하여 입력 (예: 디자인, 업무, 영감)"
                    value={formTags}
                    onChange={(e) => setFormTags(e.target.value)}
                    className="w-full bg-transparent border-none p-0 focus:ring-0 outline-none text-sm placeholder:text-gray-400"
                    id="form-tags"
                  />
                </div>
              </div>

              <div className="p-6 border-t border-gray-100 flex justify-end gap-3 bg-gray-50/50">
                <button 
                  onClick={() => setIsModalOpen(false)}
                  className="px-6 py-2.5 rounded-full text-sm font-semibold text-gray-500 hover:text-black hover:bg-gray-200 transition-all"
                >
                  취소
                </button>
                <button 
                  onClick={handleSave}
                  disabled={!formTitle.trim()}
                  className="px-8 py-2.5 rounded-full text-sm font-semibold bg-black text-white hover:bg-gray-800 transition-all shadow-lg shadow-black/20 disabled:opacity-30 disabled:shadow-none active:scale-95"
                  id="save-note-btn"
                >
                  저장하기
                </button>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      <style>{`
        ::-webkit-scrollbar {
          width: 8px;
        }
        ::-webkit-scrollbar-track {
          background: transparent;
        }
        ::-webkit-scrollbar-thumb {
          background: #E5E7EB;
          border-radius: 9999px;
        }
        ::-webkit-scrollbar-thumb:hover {
          background: #D1D5DB;
        }
      `}</style>
    </div>
  );
}
