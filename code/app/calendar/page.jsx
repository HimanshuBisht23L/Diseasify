'use client';

import { useContext, useEffect, useState } from "react";
import { usePathname } from "next/navigation";
import { userContext } from "@/Provider/UserProvider";
import Navbar from "@/components/Navbar";
import { Calendar, CheckCircle, ChevronLeft, ChevronRight, Circle, Plus, Trash2 } from "react-feather";

const MAX_TASKS_PER_DAY = 5;

export default function CalendarPage() {
    const { user } = useContext(userContext);

    const [currentDate, setCurrentDate] = useState(new Date());
    const [tasks, setTasks] = useState([]);
    const [showAddTask, setShowAddTask] = useState(false);
    const [newTask, setNewTask] = useState('');
    const [selectedDate, setSelectedDate] = useState(
        new Date().toISOString().split('T')[0]
    );

    const pathname = usePathname();

    // Calendar helpers 
    const getDaysInMonth = (d) => new Date(d.getFullYear(), d.getMonth() + 1, 0).getDate();
    const getFirstDayOfMonth = (d) => new Date(d.getFullYear(), d.getMonth(), 1).getDay();

    const daysInMonth = getDaysInMonth(currentDate);
    const firstDay = getFirstDayOfMonth(currentDate);

    const prevMonth = () => setCurrentDate(new Date(currentDate.getFullYear(), currentDate.getMonth() - 1, 1));
    const nextMonth = () => setCurrentDate(new Date(currentDate.getFullYear(), currentDate.getMonth() + 1, 1));

    const formatDateKey = (y, m, d) => `${y}-${String(m + 1).padStart(2, '0')}-${String(d).padStart(2, '0')}`;

    const getTodayKey = () => new Date().toISOString().split('T')[0];
    const isPastDate = (date) => date < getTodayKey();




    const fetchTasks = async () => {
        try {
            const res = await fetch(`/api/user/tasks/${user._id}`, {
                method: "POST",
                cache: "no-store"
            });

            if (!res.ok) return;

            const data = await res.json();
            setTasks(data || []);
        } catch (err) {
            console.error("Fetch tasks error:", err);
        }
    };


    // FETCH TASKS (DB → UI)
    useEffect(() => {
        if (!user?._id) return;
        fetchTasks();
    }, [user?._id]);


    // AUTO SYNC (LS → DB)
    useEffect(() => {
        if (!user?._id) return;

        const syncToDB = () => {
            const key = `tasks_${user._id}`;
            const lsData = localStorage.getItem(key);
            if (!lsData) return;

            navigator.sendBeacon(
                "/api/user/tasks/sync-tasks",
                JSON.stringify({ tasks: JSON.parse(lsData) })
            );
        };

        // Refresh / tab close
        window.addEventListener("beforeunload", syncToDB);

        // Route change
        return () => {
            syncToDB();
            window.removeEventListener("beforeunload", syncToDB);
        };
    }, [pathname, user?._id]);

    // ADD TASK (LOCAL ONLY)
    const handleAddTask = () => {
        if (!newTask.trim()) return;

        const countForDay = tasks.filter(t => t.date === selectedDate).length;
        if (countForDay >= MAX_TASKS_PER_DAY) {
            alert("Only 5 tasks allowed per day");
            return;
        }

        if (isPastDate(selectedDate)) {
            alert("Cannot add task to past date");
            return;
        }

        const task = {
            clientTaskId: crypto.randomUUID(),
            title: newTask.trim(),
            date: selectedDate,
            completed: false,
            overdue: false,
            createdAt: Date.now()
        };

        const updated = [...tasks, task];
        setTasks(updated);
        setNewTask('');
        setShowAddTask(false);

        localStorage.setItem(
            `tasks_${user._id}`,
            JSON.stringify(updated)
        );
    };

    // TOGGLE TASK (LOCAL ONLY)
    const toggleTask = (id) => {
        const updated = tasks.map(t =>
            t.clientTaskId === id
                ? { ...t, completed: !t.completed }
                : t
        );

        setTasks(updated);
        localStorage.setItem(
            `tasks_${user._id}`,
            JSON.stringify(updated)
        );
    };

    // DELETE TASK (LOCAL ONLY)
    const deleteTask = async (id) => {

        const Updated = tasks.filter(t =>
            t.clientTaskId !== id
        );

        setTasks(Updated);

        localStorage.setItem(
            `tasks_${user?._id}`,
            JSON.stringify(Updated)
        );


        // soft Deleted from DB
        try {
            const res = await fetch(`/api/user/tasks/delete-task`, {
                method: "POST",
                headers: {
                    "Content-Type": "application/json"
                },
                body: JSON.stringify({ clientTaskId: id })
            });

            const result = await res.json();

            if (result.success) {
                console.log(result.message);
            }

        } catch (err) {
            console.error("Delete task error:", err);
        }
    };


    return (
        <>
            <Navbar />
            < div className="flex flex-col min-h-screen bg-[var(--color-secondary)] font-poppins text-white" >

                <main className="flex-grow max-w-7xl mx-auto px-4 py-8 w-full" >

                    <div className="mb-8 flex flex-col md:flex-row justify-between items-start md:items-center gap-4" >
                        <div>
                            <h1 className="text-3xl md:text-4xl font-bold text-[var(--color-accent)] mb-2 flex items-center gap-3" >
                                <Calendar className="w-8 h-8 md:w-10 md:h-10" />
                                Farm Calendar
                            </h1>
                            < p className="text-gray-400" > Manage your seasonal tasks and crop cycles.</p>
                        </div>

                        < button
                            onClick={() => setShowAddTask(true)
                            }
                            className="flex items-center cursor-pointer gap-2 bg-[var(--color-accent)] text-black px-6 py-3 rounded-full font-bold shadow-lg hover:bg-[#e6c200] transition-colors"
                        >
                            <Plus className="w-5 h-5" /> Add Task
                        </button>
                    </div>

                    < div className="grid grid-cols-1 lg:grid-cols-3 gap-8" >

                        <div className="lg:col-span-2 bg-[var(--color-primary)] rounded-3xl p-6 md:p-8 border border-white/10 shadow-xl" >

                            <div className="flex justify-between items-center mb-8" >
                                <h2 className="text-2xl font-bold text-white" >
                                    {currentDate.toLocaleString('default', { month: 'long', year: 'numeric' })}
                                </h2>
                                < div className="flex gap-2" >
                                    <button onClick={prevMonth} className="p-2 bg-[var(--color-secondary)]/50 rounded-full hover:bg-[var(--color-secondary)] transition-colors border border-white/5" >
                                        <ChevronLeft className="w-5 h-5" />
                                    </button>
                                    < button onClick={nextMonth} className="p-2 bg-[var(--color-secondary)]/50 rounded-full hover:bg-[var(--color-secondary)] transition-colors border border-white/5" >
                                        <ChevronRight className="w-5 h-5" />
                                    </button>
                                </div>
                            </div>

                            < div className="grid grid-cols-7 mb-4 text-center" >
                                {
                                    ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'].map(day => (
                                        <div key={day} className="text-gray-400 font-medium text-sm py-2" > {day} </div>
                                    ))
                                }
                            </div>

                            < div className="grid grid-cols-7 gap-2 md:gap-4" >

                                {
                                    [...Array(firstDay)].map((_, i) => (
                                        <div key={`empty-${i}`} className="aspect-square" > </div>
                                    ))}

                                {
                                    [...Array(daysInMonth)].map((_, i) => {
                                        const day = i + 1;
                                        const dateKey = formatDateKey(currentDate.getFullYear(), currentDate.getMonth(), day);
                                        const dayTasks = tasks?.length > 0 ? tasks?.filter(t => t.date === dateKey) : [];
                                        const isToday = new Date().toDateString() === new Date(currentDate.getFullYear(), currentDate.getMonth(), day).toDateString();
                                        const isSelected = selectedDate === dateKey;

                                        return (
                                            <div
                                                key={day}
                                                onClick={() => setSelectedDate(dateKey)
                                                }
                                                className={`
                                            aspect-square rounded-2xl flex flex-col items-center justify-center relative cursor-pointer border transition-all
                                            ${isSelected
                                                        ? 'bg-[var(--color-accent)] text-black border-[var(--color-accent)]'
                                                        : 'bg-[var(--color-secondary)]/30 border-white/5 text-gray-300 hover:bg-[var(--color-secondary)]/60 hover:border-white/20'
                                                    }
                                            ${isToday && !isSelected ? 'border-[var(--color-accent)] text-[var(--color-accent)]' : ''}
                                        `}
                                            >
                                                <span className={`text-lg font-bold ${isSelected ? 'text-black' : isToday ? 'text-[var(--color-accent)]' : 'text-white'}`}> {day} </span>

                                                < div className="flex gap-1 mt-1" >
                                                    {
                                                        dayTasks?.slice(0, 3).map((task, idx) => (
                                                            <div
                                                                key={idx}
                                                                className={`w-1.5 h-1.5 rounded-full ${isSelected ? 'bg-black/50' : task.completed ? 'bg-green-500' : 'bg-red-500'}`}
                                                            > </div>
                                                        ))}
                                                </div>
                                            </div>
                                        );
                                    })}
                            </div>
                        </div>

                        < div className="bg-[var(--color-primary)] rounded-3xl p-6 border border-white/10 shadow-xl h-fit" >
                            <h2 className="text-xl font-bold text-white mb-6 flex items-center gap-2" >
                                Tasks for <span className="text-[var(--color-accent)]" > {new Date(selectedDate).toLocaleDateString('en-US', { month: 'short', day: 'numeric' })} </span>
                            </h2>

                            {showAddTask && (
                                <div className="mb-6 p-4 bg-[var(--color-secondary)]/50 rounded-xl border border-white/10 animate-in fade-in slide-in-from-top-4 duration-300" >
                                    <label className="text-xs text-gray-400 mb-1 block" > New Task </label>
                                    < div className="flex gap-2" >
                                        <input
                                            type="text"
                                            value={newTask}
                                            onChange={(e) => setNewTask(e.target.value)}
                                            placeholder="E.g., Buy Fertilizer"
                                            className="w-full bg-[var(--color-secondary)] border border-white/10 rounded-lg px-3 py-2 text-sm text-white focus:border-[var(--color-accent)] outline-none"
                                            autoFocus
                                            onKeyDown={(e) => e.key === 'Enter' && handleAddTask()}
                                        />
                                        < button
                                            onClick={handleAddTask}
                                            className="bg-[var(--color-accent)] text-black p-2 rounded-lg cursor-pointer hover:bg-[#e6c200]"
                                        >
                                            <Plus className="w-5 h-5" />
                                        </button>
                                    </div>
                                </div>
                            )}

                            <div className="space-y-3" >
                                {
                                    tasks.length > 0 && tasks?.filter(t => t.date === selectedDate)?.length > 0 ? (
                                        tasks?.filter(t => t.date === selectedDate)?.map((task, idx) => (
                                            <div
                                                key={idx}
                                                className="group flex items-center gap-3 p-4 bg-[var(--color-secondary)]/30 rounded-xl border border-white/5 hover:border-[var(--color-accent)]/30 transition-all"
                                            >
                                                <button
                                                    onClick={() => {
                                                        if (task.overdue) {
                                                            return;
                                                        }
                                                        toggleTask(task.clientTaskId)
                                                    }}
                                                    className={`flex-shrink-0 cursor-pointer transition-colors ${task.completed ? 'text-green-500' : 'text-gray-500 hover:text-[var(--color-accent)]'}`}
                                                >
                                                    {task.completed ? <CheckCircle className="w-5 h-5" /> : task.overdue ? <Circle className="w-5 h-5 fill-red-600 stroke-red-300" /> : < Circle className="w-5 h-5" />}
                                                </button>

                                                < span className={`flex-grow text-sm font-medium ${task.completed ? 'text-gray-500 line-through' : task.overdue ? "text-red-700" : ""}`}>
                                                    {task.title}
                                                </span>

                                                < button
                                                    onClick={() => deleteTask(task.clientTaskId)}
                                                    className="text-gray-600 hover:text-red-400 opacity-0 group-hover:opacity-100 transition-opacity"
                                                >
                                                    <Trash2 className="w-4 h-4" />
                                                </button>
                                            </div>
                                        ))
                                    ) : (
                                        <div className="text-center py-8 text-gray-500" >
                                            <p>No tasks for this day.</p>
                                            < button onClick={() => setShowAddTask(true)} className="cursor-pointer text-[var(--color-accent)] text-sm hover:underline mt-2" >
                                                Add a task
                                            </button>
                                        </div>
                                    )
                                }
                            </div>
                        </div>

                    </div>
                </main >
            </div >
        </>
    );
}
