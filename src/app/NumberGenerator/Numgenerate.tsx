"use client";

import { useState, useEffect, ChangeEvent } from "react";

function RandomNumberGenerater() {
  const [randomNums, setRandomNums] = useState<number[]>([]);
  const [savedNums, setSavedNums] = useState<number[]>([]);
  const [count, setCount] = useState<number>(10);

  // Load from localStorage only on the client side after the component mounts.
  // This prevents the "localStorage is not defined" error during server-side rendering.
  useEffect(() => {
    const saved = localStorage.getItem("copiedNumbers");
    if (saved) {
      // Use a `try...catch` block to safely parse JSON in case of corrupted data.
      try {
        setSavedNums(JSON.parse(saved) as number[]);
      } catch (e) {
        console.error("Failed to parse saved numbers from localStorage", e);
        // Clear corrupted data to prevent future errors.
        localStorage.removeItem("copiedNumbers");
      }
    }
  }, []); // The empty dependency array ensures this effect runs only once on mount.

  
  // Save to LocalStorage whenever savedNums changes
  useEffect(() => {
    localStorage.setItem("copiedNumbers", JSON.stringify(savedNums));
  }, [savedNums]);

  // Generate list of random numbers
  const onGenerateRandomNumbers = (): void => {
    const numbers = Array.from({ length: count }, () =>
      Math.floor(1e12 + Math.random() * 9e12)
    );
    setRandomNums(numbers);
  };

  // Copy ALL numbers and save them
  const copyAll = (): void => {
    if (randomNums.length === 0) return;
    const listText = randomNums.join("\n"); // newline separated

    // Use a temp textarea for copying to the clipboard in a way that works in iframes.
    const tempInput = document.createElement('textarea');
    tempInput.value = listText;
    document.body.appendChild(tempInput);
    tempInput.select();
    document.execCommand('copy');
    document.body.removeChild(tempInput);

    // Filter out numbers that already exist in the saved list.
    const newNumbersToAdd = randomNums.filter(num => !savedNums.includes(num));

    // Add only the new numbers to the saved list.
    setSavedNums((prev) => [...prev, ...newNumbersToAdd]);
  };

  // Clear saved numbers
  const clearSaved = (): void => {
    setSavedNums([]);
    localStorage.removeItem("copiedNumbers");
  };

  // Handle input change (count)
  const handleCountChange = (e: ChangeEvent<HTMLInputElement>): void => {
    setCount(Number(e.target.value));
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-cyan-200 to-indigo-300 p-6 flex flex-col md:flex-row gap-6 font-sans">
      
      {/* LEFT SIDE - Generator */}
      <div className="bg-white shadow-lg rounded-2xl p-6 w-full md:w-2/3">
        <h1 className="text-black text-2xl font-bold mb-4 text-center">Random Number List</h1>

        <div className="text-black mb-4 flex flex-col sm:flex-row justify-center items-center gap-2">
          <label htmlFor="count" className="font-medium">How many?</label>
          <input
            type="number"
            id="count"
            min={1}
            max={100}
            value={count}
            onChange={handleCountChange}
            className="border rounded px-2 py-1 w-24 text-center focus:outline-none focus:ring-2 focus:ring-blue-500"
          />
        </div>

        <div className="flex flex-col sm:flex-row gap-2 justify-center">
          <button
            className="bg-blue-600 text-white px-4 py-2 rounded-md hover:bg-blue-500 w-full sm:w-auto transition-colors"
            onClick={onGenerateRandomNumbers}
          >
            Generate {count} Numbers
          </button>

          <button
            className="bg-green-600 text-white px-4 py-2 rounded-md hover:bg-green-500 w-full sm:w-auto transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
            onClick={copyAll}
            disabled={randomNums.length === 0}
          >
            Copy All
          </button>
        </div>

        {/* Show generated numbers */}
        <div className="text-black mt-4 max-h-64 overflow-y-auto text-left border-t pt-4 border-gray-200">
          {randomNums.length > 0 ? (
            <ul className="list-disc pl-6 space-y-1">
              {randomNums.map((num, index) => (
                <li key={index} className="font-mono break-all">{num}</li>
              ))}
            </ul>
          ) : (
            <p className="text-gray-500 text-center">Click &quot;Generate&quot; to create a list of numbers.</p>
          )}
        </div>
      </div>

      {/* RIGHT SIDE - Saved Copied Numbers */}
      <div className="bg-white shadow-lg rounded-2xl p-6 w-full md:w-1/3">
        <h2 className="text-black text-xl font-semibold mb-4 text-center">Copied Numbers</h2>
        {savedNums.length === 0 ? (
          <p className="text-gray-500 text-center">No numbers copied yet.</p>
        ) : (
          <>
            <ul className="text-black list-decimal pl-7 space-y-1 max-h-64 overflow-y-auto">
              {savedNums.map((num, idx) => (
                <li key={idx} className="font-mono break-all">{num}</li>
              ))}
            </ul>
            <button
              onClick={clearSaved}
              className="bg-red-600 text-white px-3 py-1 rounded-md hover:bg-red-500 mt-4 w-full transition-colors"
            >
              Clear All
            </button>
          </>
        )}
      </div>
    </div>
  );
}

export default RandomNumberGenerater;
