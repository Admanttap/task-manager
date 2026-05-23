import React from "react";

export default function App() {

  // LOGIN SYSTEM
  const [username, setUsername] = React.useState("");
  const [currentUser, setCurrentUser] = React.useState(
    localStorage.getItem("currentUser") || ""
  );

  // USER DATA STATES
  const [tasks, setTasks] = React.useState([]);
  const [xp, setXp] = React.useState(0);
  const [level, setLevel] = React.useState(1);
  const [streak, setStreak] = React.useState(0);
  const [category, setCategory] =
    React.useState("General");

  const [input, setInput] = React.useState("");

  // LOAD USER DATA
  React.useEffect(() => {

    if (!currentUser) return;

    const xpKey = `${currentUser}_xp`;
    const levelKey = `${currentUser}_level`;
    const tasksKey = `${currentUser}_tasks`;
    const streakKey = `${currentUser}_streak`;
    const loginKey =
      `${currentUser}_lastLogin`;

    // LOAD SAVED DATA
    const savedXP =
      Number(localStorage.getItem(xpKey)) || 0;

    const savedLevel =
      Number(localStorage.getItem(levelKey)) || 1;

    const savedTasks =
      JSON.parse(
        localStorage.getItem(tasksKey)
      ) || [];

    const savedStreak =
      Number(localStorage.getItem(streakKey)) || 0;

    const lastLogin =
      localStorage.getItem(loginKey) || "";

    setXp(savedXP);
    setLevel(savedLevel);
    setTasks(savedTasks);

    // STREAK SYSTEM
    const today =
      new Date().toLocaleDateString();

    if (lastLogin !== today) {

      const yesterday = new Date();

      yesterday.setDate(
        yesterday.getDate() - 1
      );

      const yesterdayDate =
        yesterday.toLocaleDateString();

      let newStreak = 1;

      if (lastLogin === yesterdayDate) {
        newStreak = savedStreak + 1;
      }

      setStreak(newStreak);

      localStorage.setItem(
        streakKey,
        newStreak.toString()
      );

      localStorage.setItem(
        loginKey,
        today
      );

    } else {
      setStreak(savedStreak);
    }

  }, [currentUser]);

  // SAVE DATA
  React.useEffect(() => {

    if (!currentUser) return;

    localStorage.setItem(
      `${currentUser}_tasks`,
      JSON.stringify(tasks)
    );

  }, [tasks, currentUser]);

  React.useEffect(() => {

    if (!currentUser) return;

    localStorage.setItem(
      `${currentUser}_xp`,
      xp
    );

  }, [xp, currentUser]);

  React.useEffect(() => {

    if (!currentUser) return;

    localStorage.setItem(
      `${currentUser}_level`,
      level
    );

  }, [level, currentUser]);

  // PRIORITY SYSTEM
  const detectPriority = (task) => {

    const urgentWords = [
      "exam",
      "deadline",
      "submit",
      "meeting",
      "urgent",
      "today"
    ];

    const lower =
      task.toLowerCase();

    if (
      urgentWords.some((word) =>
        lower.includes(word)
      )
    ) {
      return "High";
    }

    if (task.length > 35) {
      return "Medium";
    }

    return "Low";
  };

  // ADD TASKS
  const addTasks = () => {

    if (!input.trim()) return;

    const splitTasks = input
      .split(/,|\n|and/)
      .map((t) => t.trim())
      .filter(Boolean);

    const formatted =
      splitTasks.map(
        (task, index) => ({
          id: Date.now() + index,
          text: task,
          completed: false,
          priority:
            detectPriority(task)
        })
      );

    setTasks((prev) => [
      ...formatted,
      ...prev
    ]);

    setInput("");
  };

  // COMPLETE TASK
  const completeTask = (id) => {

    setTasks((prev) =>
      prev.map((task) => {

        if (
          task.id === id &&
          !task.completed
        ) {

          const gainedXP =
            task.priority === "High"
              ? 25
              : task.priority === "Medium"
              ? 15
              : 10;

          const newXP =
            xp + gainedXP;

          setXp(newXP);

          if (
            newXP >= level * 100
          ) {
            setLevel(level + 1);
          }

          return {
            ...task,
            completed: true
          };
        }

        return task;
      })
    );
  };

  // LOGOUT
  const logout = () => {

    localStorage.removeItem(
      "currentUser"
    );

    window.location.reload();
  };

  // LOGIN SCREEN
  if (!currentUser) {

    return (
      <div className="min-h-screen bg-black text-white flex items-center justify-center p-6">

        <div className="w-full max-w-md bg-zinc-900 border border-zinc-800 rounded-3xl p-8">

          <h1 className="text-4xl font-bold mb-1">
            TaskManager
          </h1>

          <p className="text-zinc-500 text-sm mb-6">
            Your Trusty Task Manager
          </p>

          <input
            type="text"
            placeholder="Enter Username"
            value={username}
            onChange={(e) =>
              setUsername(e.target.value)
            }
            className="w-full bg-zinc-800 border border-zinc-700 rounded-2xl p-4 outline-none"
          />

          <button
            onClick={() => {

              if (!username.trim()) return;

              localStorage.setItem(
                "currentUser",
                username
              );

              setCurrentUser(username);
            }}
            className="mt-4 w-full bg-white text-black font-bold py-3 rounded-2xl"
          >
            Enter TaskManager
          </button>
        </div>
      </div>
    );
  }

  const progress = xp % 100;

  return (
    <div className="min-h-screen bg-black text-white p-6 font-sans">

      <div className="max-w-5xl mx-auto">

        {/* TOP BAR */}
        <div className="flex justify-between items-center mb-6">

          <div>
            <h1 className="text-4xl font-bold mb-1">
              TaskManager
            </h1>

            <p className="text-zinc-500 text-sm">
              Your Trusty Task Manager
            </p>
          </div>

          <button
            onClick={logout}
            className="bg-red-500 px-4 py-2 rounded-xl text-sm font-semibold"
          >
            Logout
          </button>
        </div>

        <div className="flex flex-col md:flex-row gap-6">

          {/* LEFT */}
          <div className="flex-1 bg-zinc-900 rounded-3xl p-6 border border-zinc-800">

            <textarea
              value={input}
              onChange={(e) =>
                setInput(e.target.value)
              }
              placeholder="Type your tasks..."
              className="w-full h-40 bg-zinc-800 border border-zinc-700 rounded-2xl p-4 resize-none outline-none"
            />

            <button
              onClick={addTasks}
              className="mt-4 w-full bg-white text-black font-bold py-3 rounded-2xl"
            >
              Organize My Chaos
            </button>
          </div>

          {/* RIGHT */}
          <div className="w-full md:w-[350px] flex flex-col gap-6">

            <div className="bg-zinc-900 rounded-3xl p-6 border border-zinc-800">

              <h2 className="text-2xl font-bold mb-4">
                Player Stats
              </h2>

              <div className="mb-4">

                <div className="flex justify-between text-sm mb-1">
                  <span>Level</span>
                  <span>{level}</span>
                </div>

                <div className="w-full h-4 bg-zinc-800 rounded-full overflow-hidden">

                  <div
                    className="h-full bg-white"
                    style={{
                      width:
                        `${progress}%`
                    }}
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-4">

                <div className="bg-zinc-800 rounded-2xl p-4 text-center">

                  <p className="text-zinc-400 text-sm">
                    XP
                  </p>

                  <h3 className="text-2xl font-bold">
                    {xp}
                  </h3>
                </div>

                <div className="bg-zinc-800 rounded-2xl p-4 text-center">

                  <p className="text-zinc-400 text-sm">
                    Streak
                  </p>

                  <h3 className="text-2xl font-bold">
                    {streak}🔥
                  </h3>
                </div>
              </div>
            </div>

            <div className="bg-zinc-900 rounded-3xl p-6 border border-zinc-800">

              <h2 className="text-2xl font-bold mb-4">
                Today's Missions
              </h2>

              <div className="space-y-3">

                {tasks.map((task) => (

                  <div
                    key={task.id}
                    className={`rounded-2xl border p-4 ${
                      task.completed
                        ? "bg-green-950 border-green-800"
                        : "bg-zinc-800 border-zinc-700"
                    }`}
                  >

                    <div className="flex justify-between gap-3">

                      <div>

                        <p
                          className={
                            task.completed
                              ? "line-through text-zinc-500"
                              : ""
                          }
                        >
                          {task.text}
                        </p>

                        <p className="text-xs text-zinc-400 mt-1">
                          Priority: {task.priority}
                        </p>
                      </div>

                      {!task.completed && (
                        <button
                          onClick={() =>
                            completeTask(task.id)
                          }
                          className="bg-white text-black px-3 py-1 rounded-xl text-sm"
                        >
                          Complete
                        </button>
                      )}
                    </div>
                  </div>
                ))}

              </div>
            </div>

          </div>
        </div>
      </div>
    </div>
  );
}
