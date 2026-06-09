import { useEffect, useRef, useState } from "react";
import type { Command } from "../types/commands";
import { useSearchCommands } from "../hooks/SearchCommands";

function CommandPalette() {
  const [searchData, setSearchData] = useState<Command[]>();
  const [key, setKey] = useState<boolean>(false);
  const [loading, setLoading] = useState<boolean>(false);

  const Searchref = useRef<HTMLInputElement | null>(null);

  useEffect(() => {
    const handleKeyPress = (event: KeyboardEvent) => {
      const isCtlK: boolean = event.ctrlKey && event.key.toLowerCase() === "k";
      const isESC: boolean = event.key.toLowerCase() === "escape";

      if (isCtlK) {
        setKey(isCtlK);
      } else if (isESC) {
        setKey(false);
      }
    };
    window.addEventListener("keydown", handleKeyPress);
    return () => window.removeEventListener("keydown", handleKeyPress);
  }, []);

  useEffect(() => {
    Searchref.current?.focus();
  }, [key]);

  const handleInputChange = async (event: any) => {
    setLoading(true);
    const SearchResult: Command[] = await useSearchCommands(event.target.value);
    if (SearchResult) {
      setSearchData(SearchResult);
    }

    if (event.target.value === "") {
      setSearchData([]);
    }
    setLoading(false);
  };

  return (
    <div className="flex flex-col justify-start align-item-center m-4">
      <div className="flex justify-center align-item-center">
        {key && (
          <input
            ref={Searchref}
            className="border-width:1px border-2 border-radius:"
            type="text"
            placeholder="Enter the keyword"
            onChange={(e) => handleInputChange(e)}
          ></input>
        )}
      </div>
      {loading && <p className="text-center">Loading...</p>}
      <div className="flex flex-col justify-start align-item-center">
        {!loading &&
          searchData &&
          searchData.length > 0 &&
          searchData.map((data) => (
            <div
              key={data.id}
              onKeyDown={(e) => {
                if (e.key === "Enter") {
                  data.action();
                }
              }}
              className="flex justify-center align-item-center mt-4 border-width:1px border-2"
            >
              <div className="flex flex-col justify-start align-item-start ">
                <div>
                  <p className="text-2xl text-red-700">Group: {data.group}</p>
                </div>

                <div className="text-sm">
                  <p>Label: {data.label}</p>
                </div>
                <div>
                  <p className="text-sm">
                    Keywords: {data.keywords?.map((value) => value + ",")}
                  </p>
                </div>
              </div>
            </div>
          ))}
      </div>
    </div>
  );
}

export default CommandPalette;
