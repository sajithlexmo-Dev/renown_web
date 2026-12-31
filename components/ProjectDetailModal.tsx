'use client';

import Link from 'next/link';
import {
  X,
  MapPin,
  Calendar,
  CheckCircle2,
  ArrowRight,
  Maximize2,
  Layers,
} from 'lucide-react';
import { ProjectItem } from '@/lib/siteData';

interface ProjectDetailModalProps {
  project: ProjectItem | null;
  onClose: () => void;
}

export default function ProjectDetailModal({
  project,
  onClose,
}: ProjectDetailModalProps) {
  if (!project) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4 sm:p-6 overflow-y-auto bg-black/60 backdrop-blur-sm animate-fade-in"
      onClick={onClose}
    >
      <div
        className="relative w-full max-w-3xl bg-white text-black rounded-2xl shadow-2xl border border-[#E5E5E5] overflow-hidden my-8 max-h-[90vh] flex flex-col"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Modal Header */}
        <div className="flex items-start justify-between px-6 sm:px-8 py-6 border-b border-[#E5E5E5] bg-white shrink-0">
          <div>
            <div className="flex items-center gap-2 text-xs font-semibold tracking-wider uppercase text-[#7D141B]">
              <span>{project.category}</span>
              <span aria-hidden="true">·</span>
              <span className="flex items-center gap-1">
                <MapPin className="w-3 h-3" />
                {project.location}
              </span>
              <span aria-hidden="true">·</span>
              <span className="flex items-center gap-1">
                <Calendar className="w-3 h-3" />
                {project.year}
              </span>
            </div>
            <h2 className="text-2xl sm:text-3xl font-bold text-black mt-1">
              {project.title}
            </h2>
            <p className="text-sm font-medium text-black/70 mt-0.5">
              {project.tagline}
            </p>
          </div>
          <button
            onClick={onClose}
            className="p-2 rounded-lg text-black/60 hover:text-black hover:bg-black/5 transition-colors cursor-pointer"
            aria-label="Close project modal"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Modal Body */}
        <div className="p-6 sm:p-8 space-y-6 overflow-y-auto flex-1">
          {/* Architectural Blueprint / Style representation */}
          <div className="p-6 rounded-xl bg-black text-white flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
            <div>
              <span className="text-xs uppercase tracking-widest text-white/75 font-semibold">
                Architectural Style
              </span>
              <p className="text-lg font-bold mt-0.5">
                {project.architecturalStyle}
              </p>
            </div>
            {project.squareMeters && (
              <div className="sm:text-right">
                <span className="text-xs uppercase tracking-widest text-white/70">
                  Total Floor Area
                </span>
                <p className="text-lg font-semibold tabular-nums text-white mt-0.5">
                  {project.squareMeters}
                </p>
              </div>
            )}
          </div>

          {/* Description */}
          <div className="space-y-2">
            <h3 className="text-xs uppercase tracking-widest font-semibold text-[#7D141B]">
              Project Overview
            </h3>
            <p className="text-base sm:text-[18px] text-black/80 leading-relaxed">
              {project.description}
            </p>
          </div>

          {/* Scope of Engagement */}
          <div className="p-5 bg-white rounded-xl border border-[#E5E5E5] space-y-3">
            <div className="flex items-center gap-2 text-sm font-bold text-black">
              <Layers className="w-4 h-4 text-[#7D141B]" />
              <span>Scope of Work Delivered</span>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 text-sm text-black/75">
              {project.scope.map((item, idx) => (
                <div key={idx} className="flex items-center gap-2">
                  <CheckCircle2 className="w-4 h-4 text-[#7D141B] shrink-0" />
                  <span>{item}</span>
                </div>
              ))}
            </div>
          </div>

          {/* Key Architectural Highlights */}
          <div className="p-5 bg-white rounded-xl border border-[#E5E5E5] space-y-3">
            <div className="flex items-center gap-2 text-sm font-bold text-black">
              <Maximize2 className="w-4 h-4 text-[#7D141B]" />
              <span>Key Architectural & Design Features</span>
            </div>
            <ul className="space-y-2 text-sm text-black/80">
              {project.highlights.map((highlight, idx) => (
                <li key={idx} className="flex items-start gap-2.5">
                  <span className="w-1.5 h-1.5 rounded-full bg-[#7D141B] mt-2 shrink-0" />
                  <span>{highlight}</span>
                </li>
              ))}
            </ul>
          </div>
        </div>

        {/* Modal Footer */}
        <div className="px-6 sm:px-8 py-4 bg-white border-t border-[#E5E5E5] flex flex-col sm:flex-row items-center justify-between gap-4 shrink-0">
          <span className="text-xs text-black/65">
            Interested in a similar architectural vision for your property?
          </span>
          <div className="flex items-center gap-3 w-full sm:w-auto">
            <button
              onClick={onClose}
              className="px-4 py-2.5 text-xs font-semibold text-black/70 hover:text-black rounded-lg transition-colors w-1/2 sm:w-auto cursor-pointer"
            >
              Close
            </button>
            <Link
              href={`/contact?project=${encodeURIComponent(project.title)}`}
              onClick={onClose}
              className="px-5 py-2.5 text-xs font-semibold uppercase tracking-wider text-white bg-[#7D141B] hover:bg-[#5E0F14] rounded-lg transition-colors flex items-center justify-center gap-2 w-1/2 sm:w-auto shadow-sm"
            >
              <span>Enquire About Similar Design</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}
