import React from "react";

interface LicenseModalProps {
  open: boolean;
  onClose: () => void;
}

export const LicenseModal: React.FC<LicenseModalProps> = ({ open, onClose }) => {
  if (!open) return null;

  return (
    <div
      className="fixed inset-0 z-60 flex items-center justify-center p-4 bg-[#04060b]/80"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div className="w-full max-w-[490px] rounded-xl p-panel-gold p-4 flex flex-col gap-3 shadow-2xl">
        <div className="flex items-center justify-between pb-2 border-b border-white/10">
          <span className="text-xs font-bold tracking-[0.08em] text-[#f0b942]">
            ABOUT · LICENSE &amp; RESEARCH ATTRIBUTION
          </span>
          <button type="button" className="p-btn" onClick={onClose}>
            ✕
          </button>
        </div>

        <div className="text-[11px] text-slate-300 leading-relaxed flex flex-col gap-2.5">
          <p>
            Interactive WebGL2 GPGPU virtual wind tunnel validating the 1933
            Prandtl bell-shaped spanload, vortex roll-up, outboard upwash, and
            proverse yaw flight mechanics.
          </p>

          <div className="rounded-lg bg-white/[0.03] border border-white/10 p-2.5 font-mono text-[10px] leading-relaxed">
            <div className="text-[#f0b942] font-bold mb-1">
              DUAL OPEN LICENSE (SPDX: GPL-3.0-or-later AND CC-BY-SA-4.0)
            </div>
            <div>
              • <strong>Source Code &amp; GLSL Shaders:</strong> GNU GPL v3.0+
              (copyleft + patent grant)
            </div>
            <div>
              • <strong>3D Exports, Visuals &amp; Docs:</strong> Creative
              Commons CC BY-SA 4.0
            </div>
          </div>

          <div className="rounded-lg bg-white/[0.03] border border-white/10 p-2.5 font-mono text-[10px] leading-relaxed">
            <div className="text-[#38bdf8] font-bold mb-1">
              RESEARCH &amp; CONTACT
            </div>
            <div>
              • <strong>Primary Source:</strong> NASA/TM-20210014683 — Albion
              H. Bowers et al. (2021)
            </div>
            <div>
              • <strong>Author Website:</strong>{" "}
              <a
                href="https://albionbowers.com/research/"
                target="_blank"
                rel="noopener noreferrer"
                className="text-[#38bdf8] hover:underline"
              >
                https://albionbowers.com/research/
              </a>
            </div>
            <div>
              • <strong>Simulator:</strong>{" "}
              <a
                href="https://www.instagram.com/suddu.i/"
                target="_blank"
                rel="noopener noreferrer"
                className="text-[#38bdf8] font-bold hover:underline"
              >
                PHOENIX
              </a>
            </div>
            <div>
              • <strong>Discord:</strong>{" "}
              <span className="text-[#f0b942]">137.suddu</span>
            </div>
            <div>
              • <strong>Email:</strong>{" "}
              <a
                href="mailto:137.suddu@gmail.com"
                className="text-[#38bdf8] hover:underline"
              >
                137.suddu@gmail.com
              </a>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
