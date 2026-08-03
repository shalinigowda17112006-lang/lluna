'use client';

import React, { useState, useEffect } from 'react';
import { Navbar } from '@/components/navbar';
import { Sidebar } from '@/components/sidebar';
import { Rubric } from '@/types/database';
import { dbService } from '@/lib/db-service';
import { Sliders, Plus, Edit2, Trash2, ArrowUp, ArrowDown, Check, X, Award } from 'lucide-react';
import { toast } from 'sonner';

export default function AdminRubricsPage() {
  const [rubrics, setRubrics] = useState<Rubric[]>([]);
  const [loading, setLoading] = useState(true);

  // Form modal state (Create / Edit)
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingRubric, setEditingRubric] = useState<Rubric | null>(null);
  const [titleInput, setTitleInput] = useState('');
  const [maxMarksInput, setMaxMarksInput] = useState<number>(20);
  const [orderInput, setOrderInput] = useState<number>(1);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const loadRubrics = async () => {
    setLoading(true);
    try {
      const data = await dbService.getRubrics();
      setRubrics(data);
    } catch (error) {
      toast.error('Failed to load rubrics');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadRubrics();
  }, []);

  const openCreateModal = () => {
    setEditingRubric(null);
    setTitleInput('');
    setMaxMarksInput(20);
    setOrderInput(rubrics.length + 1);
    setIsModalOpen(true);
  };

  const openEditModal = (rubric: Rubric) => {
    setEditingRubric(rubric);
    setTitleInput(rubric.title);
    setMaxMarksInput(rubric.max_marks);
    setOrderInput(rubric.display_order);
    setIsModalOpen(true);
  };

  const handleSaveRubric = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!titleInput.trim() || maxMarksInput <= 0) {
      toast.error('Please enter valid rubric title and positive max marks');
      return;
    }
    setIsSubmitting(true);
    try {
      if (editingRubric) {
        await dbService.updateRubric(editingRubric.id, {
          title: titleInput.trim(),
          max_marks: Number(maxMarksInput),
          display_order: Number(orderInput),
        });
        toast.success('Rubric updated successfully');
      } else {
        await dbService.createRubric(titleInput.trim(), Number(maxMarksInput), Number(orderInput));
        toast.success('Rubric created successfully');
      }
      setIsModalOpen(false);
      loadRubrics();
    } catch (error) {
      toast.error('Failed to save rubric');
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleDeleteRubric = async (id: number, title: string) => {
    if (!confirm(`Are you sure you want to delete the rubric "${title}"?`)) return;
    try {
      await dbService.deleteRubric(id);
      toast.success('Rubric deleted');
      loadRubrics();
    } catch (error) {
      toast.error('Failed to delete rubric');
    }
  };

  const moveOrder = async (index: number, direction: 'up' | 'down') => {
    const targetIdx = direction === 'up' ? index - 1 : index + 1;
    if (targetIdx < 0 || targetIdx >= rubrics.length) return;

    const itemA = rubrics[index];
    const itemB = rubrics[targetIdx];

    try {
      await dbService.updateRubric(itemA.id, { display_order: itemB.display_order });
      await dbService.updateRubric(itemB.id, { display_order: itemA.display_order });
      loadRubrics();
    } catch (e) {
      toast.error('Failed to update display order');
    }
  };

  const totalMaxMarks = rubrics.reduce((sum, r) => sum + Number(r.max_marks), 0);

  return (
    <div className="min-h-screen flex flex-col">
      <Navbar role="admin" userName="System Administrator" />

      <div className="flex-1 flex flex-col md:flex-row max-w-7xl w-full mx-auto">
        <Sidebar role="admin" />

        <main className="flex-1 p-6 sm:p-10 space-y-8">
          {/* Header */}
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div className="space-y-1">
              <h1 className="text-3xl sm:text-4xl font-serif text-ink font-medium tracking-tight">
                Dynamic Evaluation Rubrics
              </h1>
              <p className="text-xs text-ink-muted">
                Define criteria, max score caps, and display sequence for evaluator forms.
              </p>
            </div>

            <button
              onClick={openCreateModal}
              className="btn-pill-primary text-xs px-4 py-2.5 flex items-center gap-2 shrink-0 self-start sm:self-auto"
            >
              <Plus className="w-4 h-4" />
              <span>Create Rubric</span>
            </button>
          </div>

          {/* Rubrics Total Summary Card */}
          <div className="editorial-card p-6 flex flex-col sm:flex-row items-center justify-between gap-4">
            <div className="flex items-center gap-4">
              <div className="w-12 h-12 rounded-2xl bg-stone-900 text-stone-50 flex items-center justify-center">
                <Award className="w-6 h-6" />
              </div>
              <div>
                <span className="text-xs uppercase font-semibold text-ink-muted tracking-wider block">
                  Total Active Weightage
                </span>
                <span className="text-2xl font-serif font-bold text-ink">
                  {totalMaxMarks} Points
                </span>
              </div>
            </div>

            <div className="text-xs text-stone-500 max-w-md text-right sm:text-left leading-relaxed">
              Marks entered by evaluators are dynamically constrained by these max limits.
            </div>
          </div>

          {/* Rubrics List */}
          {loading ? (
            <div className="p-12 text-center text-xs text-ink-muted">Loading rubrics...</div>
          ) : (
            <div className="space-y-4">
              {rubrics.map((rubric, idx) => (
                <div
                  key={rubric.id}
                  className="editorial-card p-6 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 hover:border-stone-300 transition-all"
                >
                  <div className="flex items-center gap-4">
                    {/* Display Order & Reorder Controls */}
                    <div className="flex flex-col items-center justify-center p-2 rounded-xl bg-stone-100/80 border border-stone-200/60">
                      <button
                        disabled={idx === 0}
                        onClick={() => moveOrder(idx, 'up')}
                        className="p-1 text-stone-500 hover:text-stone-900 disabled:opacity-30"
                        title="Move Up"
                      >
                        <ArrowUp className="w-3.5 h-3.5" />
                      </button>
                      <span className="text-xs font-mono font-bold text-stone-800 my-0.5">
                        #{rubric.display_order}
                      </span>
                      <button
                        disabled={idx === rubrics.length - 1}
                        onClick={() => moveOrder(idx, 'down')}
                        className="p-1 text-stone-500 hover:text-stone-900 disabled:opacity-30"
                        title="Move Down"
                      >
                        <ArrowDown className="w-3.5 h-3.5" />
                      </button>
                    </div>

                    <div>
                      <h3 className="text-xl font-serif font-semibold text-ink">
                        {rubric.title}
                      </h3>
                      <span className="text-xs text-stone-500">
                        Max Score: <strong className="text-ink font-semibold">{rubric.max_marks} Marks</strong>
                      </span>
                    </div>
                  </div>

                  {/* Actions */}
                  <div className="flex items-center gap-2 self-end sm:self-auto">
                    <button
                      onClick={() => openEditModal(rubric)}
                      className="btn-pill-secondary text-xs px-3.5 py-1.5 flex items-center gap-1.5"
                    >
                      <Edit2 className="w-3.5 h-3.5" />
                      <span>Edit</span>
                    </button>
                    <button
                      onClick={() => handleDeleteRubric(rubric.id, rubric.title)}
                      className="p-2 rounded-full text-stone-400 hover:text-red-600 hover:bg-red-50 transition-colors"
                      title="Delete Rubric"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}

          {/* Create / Edit Rubric Modal */}
          {isModalOpen && (
            <div className="fixed inset-0 z-50 bg-stone-900/40 backdrop-blur-sm flex items-center justify-center p-4">
              <div className="editorial-card max-w-md w-full p-6 space-y-6">
                <div className="flex items-center justify-between border-b border-stone-100 pb-4">
                  <h3 className="text-xl font-serif font-semibold text-ink">
                    {editingRubric ? 'Edit Rubric Criteria' : 'Create New Rubric'}
                  </h3>
                  <button
                    onClick={() => setIsModalOpen(false)}
                    className="p-1 rounded-lg text-stone-400 hover:text-stone-700"
                  >
                    <X className="w-5 h-5" />
                  </button>
                </div>

                <form onSubmit={handleSaveRubric} className="space-y-4">
                  <div className="space-y-1.5">
                    <label className="block text-xs font-semibold uppercase text-ink-muted">
                      Rubric Title
                    </label>
                    <input
                      type="text"
                      required
                      placeholder="e.g. Presentation & Delivery"
                      value={titleInput}
                      onChange={(e) => setTitleInput(e.target.value)}
                      className="w-full px-3.5 py-2.5 rounded-xl border border-stone-200 text-xs focus:ring-2 focus:ring-stone-900/10 focus:outline-none"
                    />
                  </div>

                  <div className="grid grid-cols-2 gap-4">
                    <div className="space-y-1.5">
                      <label className="block text-xs font-semibold uppercase text-ink-muted">
                        Maximum Marks
                      </label>
                      <input
                        type="number"
                        min={1}
                        max={100}
                        required
                        value={maxMarksInput}
                        onChange={(e) => setMaxMarksInput(Number(e.target.value))}
                        className="w-full px-3.5 py-2.5 rounded-xl border border-stone-200 text-xs focus:ring-2 focus:ring-stone-900/10 focus:outline-none"
                      />
                    </div>

                    <div className="space-y-1.5">
                      <label className="block text-xs font-semibold uppercase text-ink-muted">
                        Display Order
                      </label>
                      <input
                        type="number"
                        min={1}
                        required
                        value={orderInput}
                        onChange={(e) => setOrderInput(Number(e.target.value))}
                        className="w-full px-3.5 py-2.5 rounded-xl border border-stone-200 text-xs focus:ring-2 focus:ring-stone-900/10 focus:outline-none"
                      />
                    </div>
                  </div>

                  <div className="pt-4 flex items-center justify-end gap-3">
                    <button
                      type="button"
                      onClick={() => setIsModalOpen(false)}
                      className="btn-pill-secondary text-xs"
                    >
                      Cancel
                    </button>
                    <button
                      type="submit"
                      disabled={isSubmitting}
                      className="btn-pill-primary text-xs disabled:opacity-50"
                    >
                      {isSubmitting ? 'Saving...' : 'Save Rubric'}
                    </button>
                  </div>
                </form>
              </div>
            </div>
          )}
        </main>
      </div>
    </div>
  );
}
