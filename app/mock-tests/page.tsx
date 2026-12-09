"use client";

import { useCallback, useEffect, useState, type FormEvent } from "react";
import { Edit2, ListChecks, Plus, Search, Trash2, X } from "lucide-react";
import AdminShell from "@/app/components/AdminShell";
import { adminRequest } from "@/lib/api";

interface MockTestItem {
  id: number;
  title: string;
  exam: string;
  subject: string;
  questions: number;
  duration: number;
  marks: number;
  difficulty: string;
  tag: string;
  isFree: boolean;
  price: number;
  status: string;
}

interface QuestionItem {
  id: number;
  questionText: string;
  options: string[];
  correctOptionIndex: number;
  marks: number;
  negativeMarks: number;
  explanation: string;
  sortOrder: number;
}

const emptyTestForm = {
  title: "",
  exam: "UPSC",
  subject: "",
  duration: 60,
  marks: 100,
  difficulty: "Medium",
  tag: "",
  isFree: true,
  status: "published",
};

const emptyQuestionForm = {
  questionText: "",
  optionA: "",
  optionB: "",
  optionC: "",
  optionD: "",
  correctOptionIndex: 0,
  marks: 2,
  negativeMarks: 0.66,
  explanation: "",
};

export default function AdminMockTestsPage() {
  const [tests, setTests] = useState<MockTestItem[]>([]);
  const [search, setSearch] = useState("");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const [testModalOpen, setTestModalOpen] = useState(false);
  const [editingTestId, setEditingTestId] = useState<number | null>(null);
  const [testForm, setTestForm] = useState(emptyTestForm);
  const [savingTest, setSavingTest] = useState(false);

  const [questionModalTest, setQuestionModalTest] =
    useState<MockTestItem | null>(null);
  const [questions, setQuestions] = useState<QuestionItem[]>([]);
  const [qForm, setQForm] = useState(emptyQuestionForm);
  const [savingQ, setSavingQ] = useState(false);

  const loadTests = useCallback(async () => {
    try {
      setLoading(true);
      const q = search.trim()
        ? `?limit=100&search=${encodeURIComponent(search.trim())}`
        : "?limit=100";
      const res = await adminRequest<{
        success: boolean;
        data: MockTestItem[];
      }>(`/admin/mock-tests${q}`);
      setTests(res.data || []);
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "Failed to load mock tests."
      );
    } finally {
      setLoading(false);
    }
  }, [search]);

  useEffect(() => {
    loadTests();
  }, [loadTests]);

  const openCreateTest = () => {
    setEditingTestId(null);
    setTestForm(emptyTestForm);
    setTestModalOpen(true);
  };

  const openEditTest = (t: MockTestItem) => {
    setEditingTestId(t.id);
    setTestForm({
      title: t.title,
      exam: t.exam,
      subject: t.subject,
      duration: t.duration,
      marks: t.marks,
      difficulty: t.difficulty,
      tag: t.tag || "",
      isFree: t.isFree,
      status: t.status,
    });
    setTestModalOpen(true);
  };

  const handleSaveTest = async (e: FormEvent) => {
    e.preventDefault();
    try {
      setSavingTest(true);
      setError("");
      const payload = {
        ...testForm,
        duration: Number(testForm.duration) || 60,
        marks: Number(testForm.marks) || 100,
      };
      if (editingTestId) {
        await adminRequest(`/admin/mock-tests/${editingTestId}`, {
          method: "PUT",
          body: JSON.stringify(payload),
        });
      } else {
        await adminRequest("/admin/mock-tests", {
          method: "POST",
          body: JSON.stringify(payload),
        });
      }
      setTestModalOpen(false);
      await loadTests();
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "Failed to save mock test."
      );
    } finally {
      setSavingTest(false);
    }
  };

  const handleDeleteTest = async (id: number) => {
    if (!confirm("Delete this mock test and all its questions?")) return;
    try {
      await adminRequest(`/admin/mock-tests/${id}`, { method: "DELETE" });
      await loadTests();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Delete failed.");
    }
  };

  const openQuestionsManager = async (t: MockTestItem) => {
    setQuestionModalTest(t);
    setQForm(emptyQuestionForm);
    try {
      const res = await adminRequest<{
        success: boolean;
        data: QuestionItem[];
      }>(`/admin/mock-tests/${t.id}/questions`);
      setQuestions(res.data || []);
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "Failed to load questions."
      );
    }
  };

  const handleAddQuestion = async (e: FormEvent) => {
    e.preventDefault();
    if (!questionModalTest) return;
    try {
      setSavingQ(true);
      await adminRequest(`/admin/mock-tests/${questionModalTest.id}/questions`, {
        method: "POST",
        body: JSON.stringify({
          questionText: qForm.questionText,
          options: [qForm.optionA, qForm.optionB, qForm.optionC, qForm.optionD],
          correctOptionIndex: Number(qForm.correctOptionIndex),
          marks: Number(qForm.marks) || 2,
          negativeMarks: Number(qForm.negativeMarks) || 0,
          explanation: qForm.explanation,
          sortOrder: questions.length + 1,
        }),
      });
      setQForm(emptyQuestionForm);
      await openQuestionsManager(questionModalTest);
      await loadTests();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to add question.");
    } finally {
      setSavingQ(false);
    }
  };

  const handleDeleteQuestion = async (questionId: number) => {
    if (!questionModalTest) return;
    try {
      await adminRequest(`/admin/questions/${questionId}`, {
        method: "DELETE",
      });
      await openQuestionsManager(questionModalTest);
      await loadTests();
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "Failed to delete question."
      );
    }
  };

  return (
    <AdminShell
      title="Mock Tests & Question Bank"
      subtitle="Create mock tests and manage MCQ questions"
      actions={
        <button
          type="button"
          onClick={openCreateTest}
          className="inline-flex items-center gap-2 rounded-xl bg-blue-600 px-4 py-2.5 text-sm font-bold text-white hover:bg-blue-500"
        >
          <Plus size={17} /> Add Mock Test
        </button>
      }
    >
      {error && (
        <div className="mb-5 rounded-xl border border-red-500/30 bg-red-500/10 px-4 py-3 text-sm text-red-300">
          {error}
        </div>
      )}

      <div className="mb-6 relative max-w-md">
        <Search
          size={17}
          className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400"
        />
        <input
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          placeholder="Search mock tests..."
          className="w-full rounded-xl border border-[#263449] bg-[#111827] py-2.5 pl-10 pr-4 text-sm text-white outline-none focus:border-blue-500"
        />
      </div>

      <div className="rounded-2xl border border-[#263449] bg-[#111827] overflow-x-auto">
        <table className="w-full text-left text-sm">
          <thead className="border-b border-[#263449] text-xs uppercase text-slate-400">
            <tr>
              <th className="px-5 py-4">Mock Test</th>
              <th className="px-5 py-4">Exam</th>
              <th className="px-5 py-4">Questions</th>
              <th className="px-5 py-4">Difficulty</th>
              <th className="px-5 py-4">Status</th>
              <th className="px-5 py-4 text-right">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-[#263449]">
            {loading ? (
              <tr>
                <td colSpan={6} className="px-5 py-8 text-center text-slate-400">
                  Loading mock tests...
                </td>
              </tr>
            ) : tests.length === 0 ? (
              <tr>
                <td colSpan={6} className="px-5 py-8 text-center text-slate-400">
                  No mock tests found.
                </td>
              </tr>
            ) : (
              tests.map((t) => (
                <tr key={t.id} className="hover:bg-[#172338]/40">
                  <td className="px-5 py-4">
                    <p className="font-bold text-white">{t.title}</p>
                    <p className="text-xs text-slate-400">
                      {t.subject} • {t.duration} min • {t.marks} marks
                    </p>
                  </td>
                  <td className="px-5 py-4 text-slate-300">{t.exam}</td>
                  <td className="px-5 py-4 text-slate-300">{t.questions}</td>
                  <td className="px-5 py-4 text-slate-300">{t.difficulty}</td>
                  <td className="px-5 py-4">
                    <span
                      className={`px-2.5 py-1 rounded-md text-xs font-bold ${
                        t.status === "published"
                          ? "bg-emerald-500/10 text-emerald-400"
                          : "bg-amber-500/10 text-amber-400"
                      }`}
                    >
                      {t.status}
                    </span>
                  </td>
                  <td className="px-5 py-4 text-right">
                    <div className="inline-flex items-center gap-2">
                      <button
                        type="button"
                        onClick={() => openQuestionsManager(t)}
                        className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-blue-500/30 bg-blue-500/10 text-xs font-bold text-blue-300 hover:bg-blue-600 hover:text-white"
                      >
                        <ListChecks size={14} /> Questions
                      </button>
                      <button
                        type="button"
                        onClick={() => openEditTest(t)}
                        className="p-2 rounded-lg border border-[#263449] text-slate-300 hover:border-blue-500 hover:text-blue-400"
                      >
                        <Edit2 size={15} />
                      </button>
                      <button
                        type="button"
                        onClick={() => handleDeleteTest(t.id)}
                        className="p-2 rounded-lg border border-[#263449] text-slate-300 hover:border-red-500 hover:text-red-400"
                      >
                        <Trash2 size={15} />
                      </button>
                    </div>
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>

      {/* Create/Edit Test Modal */}
      {testModalOpen && (
        <div className="fixed inset-0 z-50 bg-black/70 flex items-center justify-center p-4">
          <div className="w-full max-w-xl rounded-2xl border border-[#263449] bg-[#111827] p-6">
            <div className="flex items-center justify-between mb-5">
              <h2 className="text-lg font-extrabold text-white">
                {editingTestId ? "Edit Mock Test" : "Create Mock Test"}
              </h2>
              <button
                type="button"
                onClick={() => setTestModalOpen(false)}
                className="text-slate-400 hover:text-white"
              >
                <X size={20} />
              </button>
            </div>
            <form onSubmit={handleSaveTest} className="space-y-4">
              <div>
                <label className="block text-xs font-bold text-slate-300 mb-1.5">
                  Test Title
                </label>
                <input
                  required
                  value={testForm.title}
                  onChange={(e) =>
                    setTestForm({ ...testForm, title: e.target.value })
                  }
                  className="w-full rounded-xl border border-[#263449] bg-[#0B1020] px-3.5 py-2.5 text-sm text-white"
                />
              </div>
              <div className="grid sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-bold text-slate-300 mb-1.5">
                    Exam Category
                  </label>
                  <input
                    required
                    value={testForm.exam}
                    onChange={(e) =>
                      setTestForm({ ...testForm, exam: e.target.value })
                    }
                    className="w-full rounded-xl border border-[#263449] bg-[#0B1020] px-3.5 py-2.5 text-sm text-white"
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold text-slate-300 mb-1.5">
                    Subject
                  </label>
                  <input
                    required
                    value={testForm.subject}
                    onChange={(e) =>
                      setTestForm({ ...testForm, subject: e.target.value })
                    }
                    className="w-full rounded-xl border border-[#263449] bg-[#0B1020] px-3.5 py-2.5 text-sm text-white"
                  />
                </div>
              </div>
              <div className="grid sm:grid-cols-4 gap-4">
                <div>
                  <label className="block text-xs font-bold text-slate-300 mb-1.5">
                    Duration (min)
                  </label>
                  <input
                    type="number"
                    value={testForm.duration}
                    onChange={(e) =>
                      setTestForm({
                        ...testForm,
                        duration: Number(e.target.value),
                      })
                    }
                    className="w-full rounded-xl border border-[#263449] bg-[#0B1020] px-3.5 py-2.5 text-sm text-white"
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold text-slate-300 mb-1.5">
                    Total Marks
                  </label>
                  <input
                    type="number"
                    value={testForm.marks}
                    onChange={(e) =>
                      setTestForm({ ...testForm, marks: Number(e.target.value) })
                    }
                    className="w-full rounded-xl border border-[#263449] bg-[#0B1020] px-3.5 py-2.5 text-sm text-white"
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold text-slate-300 mb-1.5">
                    Difficulty
                  </label>
                  <select
                    value={testForm.difficulty}
                    onChange={(e) =>
                      setTestForm({ ...testForm, difficulty: e.target.value })
                    }
                    className="w-full rounded-xl border border-[#263449] bg-[#0B1020] px-3.5 py-2.5 text-sm text-white"
                  >
                    <option>Easy</option>
                    <option>Medium</option>
                    <option>Hard</option>
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-bold text-slate-300 mb-1.5">
                    Status
                  </label>
                  <select
                    value={testForm.status}
                    onChange={(e) =>
                      setTestForm({ ...testForm, status: e.target.value })
                    }
                    className="w-full rounded-xl border border-[#263449] bg-[#0B1020] px-3.5 py-2.5 text-sm text-white"
                  >
                    <option value="published">published</option>
                    <option value="draft">draft</option>
                  </select>
                </div>
              </div>
              <div className="flex justify-end gap-3 pt-2">
                <button
                  type="button"
                  onClick={() => setTestModalOpen(false)}
                  className="rounded-xl border border-[#263449] px-4 py-2.5 text-sm font-bold text-slate-300"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={savingTest}
                  className="rounded-xl bg-blue-600 px-5 py-2.5 text-sm font-bold text-white hover:bg-blue-500"
                >
                  {savingTest ? "Saving..." : "Save Test"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Questions Manager Modal */}
      {questionModalTest && (
        <div className="fixed inset-0 z-50 bg-black/75 flex items-center justify-center p-4">
          <div className="w-full max-w-3xl max-h-[90vh] overflow-y-auto rounded-2xl border border-[#263449] bg-[#111827] p-6">
            <div className="flex items-center justify-between mb-5">
              <div>
                <h2 className="text-lg font-extrabold text-white">
                  Questions: {questionModalTest.title}
                </h2>
                <p className="text-xs text-slate-400">
                  {questions.length} configured questions
                </p>
              </div>
              <button
                type="button"
                onClick={() => setQuestionModalTest(null)}
                className="text-slate-400 hover:text-white"
              >
                <X size={20} />
              </button>
            </div>

            <form
              onSubmit={handleAddQuestion}
              className="rounded-xl border border-[#263449] bg-[#0B1020] p-4 space-y-3 mb-6"
            >
              <p className="text-xs font-bold uppercase tracking-wider text-blue-400">
                Add New Question
              </p>
              <textarea
                required
                rows={2}
                placeholder="Enter question text..."
                value={qForm.questionText}
                onChange={(e) =>
                  setQForm({ ...qForm, questionText: e.target.value })
                }
                className="w-full rounded-xl border border-[#263449] bg-[#111827] px-3 py-2 text-sm text-white"
              />
              <div className="grid sm:grid-cols-2 gap-3">
                <input
                  required
                  placeholder="Option A"
                  value={qForm.optionA}
                  onChange={(e) => setQForm({ ...qForm, optionA: e.target.value })}
                  className="rounded-xl border border-[#263449] bg-[#111827] px-3 py-2 text-sm text-white"
                />
                <input
                  required
                  placeholder="Option B"
                  value={qForm.optionB}
                  onChange={(e) => setQForm({ ...qForm, optionB: e.target.value })}
                  className="rounded-xl border border-[#263449] bg-[#111827] px-3 py-2 text-sm text-white"
                />
                <input
                  required
                  placeholder="Option C"
                  value={qForm.optionC}
                  onChange={(e) => setQForm({ ...qForm, optionC: e.target.value })}
                  className="rounded-xl border border-[#263449] bg-[#111827] px-3 py-2 text-sm text-white"
                />
                <input
                  required
                  placeholder="Option D"
                  value={qForm.optionD}
                  onChange={(e) => setQForm({ ...qForm, optionD: e.target.value })}
                  className="rounded-xl border border-[#263449] bg-[#111827] px-3 py-2 text-sm text-white"
                />
              </div>
              <div className="grid sm:grid-cols-3 gap-3">
                <div>
                  <label className="block text-[11px] font-bold text-slate-400 mb-1">
                    Correct Option
                  </label>
                  <select
                    value={qForm.correctOptionIndex}
                    onChange={(e) =>
                      setQForm({
                        ...qForm,
                        correctOptionIndex: Number(e.target.value),
                      })
                    }
                    className="w-full rounded-xl border border-[#263449] bg-[#111827] px-3 py-2 text-sm text-white"
                  >
                    <option value={0}>Option A</option>
                    <option value={1}>Option B</option>
                    <option value={2}>Option C</option>
                    <option value={3}>Option D</option>
                  </select>
                </div>
                <div>
                  <label className="block text-[11px] font-bold text-slate-400 mb-1">
                    Marks
                  </label>
                  <input
                    type="number"
                    step="0.5"
                    value={qForm.marks}
                    onChange={(e) =>
                      setQForm({ ...qForm, marks: Number(e.target.value) })
                    }
                    className="w-full rounded-xl border border-[#263449] bg-[#111827] px-3 py-2 text-sm text-white"
                  />
                </div>
                <div>
                  <label className="block text-[11px] font-bold text-slate-400 mb-1">
                    Negative Marks
                  </label>
                  <input
                    type="number"
                    step="0.01"
                    value={qForm.negativeMarks}
                    onChange={(e) =>
                      setQForm({
                        ...qForm,
                        negativeMarks: Number(e.target.value),
                      })
                    }
                    className="w-full rounded-xl border border-[#263449] bg-[#111827] px-3 py-2 text-sm text-white"
                  />
                </div>
              </div>
              <input
                placeholder="Explanation (optional)"
                value={qForm.explanation}
                onChange={(e) =>
                  setQForm({ ...qForm, explanation: e.target.value })
                }
                className="w-full rounded-xl border border-[#263449] bg-[#111827] px-3 py-2 text-sm text-white"
              />
              <button
                type="submit"
                disabled={savingQ}
                className="rounded-xl bg-blue-600 px-4 py-2 text-xs font-bold text-white hover:bg-blue-500"
              >
                {savingQ ? "Adding..." : "Add Question"}
              </button>
            </form>

            <div className="space-y-3">
              {questions.map((q, idx) => (
                <div
                  key={q.id}
                  className="rounded-xl border border-[#263449] bg-[#0B1020] p-4 flex justify-between gap-4"
                >
                  <div>
                    <p className="text-sm font-bold text-white">
                      {idx + 1}. {q.questionText}
                    </p>
                    <p className="text-xs text-emerald-400 mt-1">
                      Answer: {q.options[q.correctOptionIndex]} (+{q.marks} / -
                      {q.negativeMarks})
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() => handleDeleteQuestion(q.id)}
                    className="p-2 h-fit rounded-lg border border-[#263449] text-slate-400 hover:border-red-500 hover:text-red-400"
                  >
                    <Trash2 size={14} />
                  </button>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}
    </AdminShell>
  );
}
