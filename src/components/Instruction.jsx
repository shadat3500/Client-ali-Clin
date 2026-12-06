import { useState, useEffect } from "react";
import { Plus } from "lucide-react";
import "./Instructions.css";
import { AddInstructionModal } from "./Modals/AddInstructionModal";

export function Instructions({ onSelectInstruction }) {
  const [instructions, setInstructions] = useState(() => {
    // Initialize state from local storage or use default instructions
    const savedInstructions = localStorage.getItem("userInstructions");
    return savedInstructions
      ? JSON.parse(savedInstructions)
      : [
          "Do you want to prepare documents for new patients?",
          "Do you want to prepare documents for new patients?",
        ];
  });

  const [isModalOpen, setIsModalOpen] = useState(false);

  // Save instructions to local storage whenever they change
  useEffect(() => {
    localStorage.setItem("userInstructions", JSON.stringify(instructions));
  }, [instructions]);

  const handleAddInstruction = (newInstruction) => {
    setInstructions([...instructions, newInstruction]);
  };

  return (
    <div className="p-4 z-10">
      <h2 className="text-xl font-bold mb-3">Instructions</h2>

      {/* Scrollable instruction list */}
      <div
        className="space-y-3 overflow-y-auto pr-2 mb-4"
        style={{
          height: "200px",
          scrollbarWidth: "thin",
          scrollbarColor: "#CBD5E0 #EDF2F7",
        }}
      >
        {instructions.map((instruction, index) => (
          <div
            key={index}
            className="p-2 bg-white rounded-lg shadow cursor-pointer hover:bg-gray-50 transition-colors border border-gray-400 dark:bg-gray-800 dark:border-gray-600 dark:hover:bg-gray-700"
            onClick={() => onSelectInstruction(instruction)}
          >
            <p className="text-gray-800 dark:text-gray-200">{instruction}</p>
          </div>
        ))}
      </div>

      {/* Add instruction button */}
      <button
        onClick={() => setIsModalOpen(true)}
        className="mt-2 p-3 w-full flex items-center justify-center text-blue-500 hover:bg-blue-50 rounded-full border-2 border-blue-500 dark:hover:bg-gray-800 dark:border-blue-400 dark:text-blue-400"
      >
        <Plus className="w-6 h-6" />
      </button>

      {/* Add instruction modal */}
      <AddInstructionModal
        isOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
        onAdd={handleAddInstruction}
      />
    </div>
  );
}