

import { X } from "lucide-react"

export function AddInstructionModal({ isOpen, onClose, onAdd }) {
  if (!isOpen) return null

  const handleSubmit = (e) => {
    e.preventDefault()
    const formData = new FormData(e.target)
    const instruction = formData.get("instruction")
    if (instruction.trim()) {
      onAdd(instruction)
      onClose()
    }
  }

  return (
    <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50">
      <div className="bg-white dark:bg-gray-800 rounded-lg w-full max-w-md p-6 relative">
        <button
          onClick={onClose}
          className="absolute right-4 top-4 text-gray-500 hover:text-gray-700 dark:text-gray-400 dark:hover:text-gray-200"
        >
          <X size={24} />
        </button>

        <h2 className="text-xl font-bold mb-4 dark:text-white text-black">Add New Instruction</h2>

        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <textarea
              name="instruction"
              className="w-full p-3 border rounded-lg resize-none dark:bg-gray-700 dark:border-gray-600 dark:text-white text-black"
              rows={4}
              placeholder="Type your instruction here..."
              autoFocus
            />
          </div>

          <div className="flex gap-3 justify-end">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2 text-gray-700 bg-gray-100 rounded-lg hover:bg-gray-200 dark:bg-gray-700 dark:text-gray-300 dark:hover:bg-gray-600"
            >
              Cancel
            </button>
            <button type="submit" className="px-4 py-2 text-white bg-blue-500 rounded-lg hover:bg-blue-600">
              Add Instruction
            </button>
          </div>
        </form>
      </div>
    </div>
  )
}

