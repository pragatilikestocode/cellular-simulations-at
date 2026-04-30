/* =============================================
   MAIN.js — Tab Switching
   Theory of Computation Project

   This file handles switching between the
   Game of Life tab and the Rule 110 tab.
   ============================================= */

function switchTab(tabName) {
  // Update tab button styles
  document.querySelectorAll('.tab').forEach((btn, index) => {
    const isActive = (tabName === 'gol' && index === 0) ||
                     (tabName === 'r110' && index === 1);
    btn.classList.toggle('active', isActive);
  });

  // Show/hide sections
  document.querySelectorAll('.section').forEach((section, index) => {
    const isActive = (tabName === 'gol' && index === 0) ||
                     (tabName === 'r110' && index === 1);
    section.classList.toggle('active', isActive);
  });
}
