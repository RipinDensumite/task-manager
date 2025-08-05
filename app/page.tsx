"use client"

import { useState, useMemo, useRef, useEffect } from "react"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Card, CardContent } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Textarea } from "@/components/ui/textarea"
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog"
import { Label } from "@/components/ui/label"
import { Progress } from "@/components/ui/progress"
import { Checkbox } from "@/components/ui/checkbox"
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
  DropdownMenuSeparator,
} from "@/components/ui/dropdown-menu"
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover"
import { Command, CommandList, CommandEmpty, CommandGroup, CommandInput, CommandItem } from "@/components/ui/command"
import {
  Plus,
  Search,
  MoreHorizontal,
  Clock,
  CheckCircle2,
  Circle,
  Pause,
  Edit3,
  Copy,
  ArrowRight,
  Calendar,
  AlertTriangle,
  Minus,
  Folder,
  FolderOpen,
  Tag,
  Timer,
  Archive,
  Star,
  Trash2,
  Filter,
  SortAsc,
  Eye,
  CalendarDays,
  Zap,
} from "lucide-react"

type TaskType = "task" | "note" | "follow-up"
type TaskStatus = "todo" | "in-progress" | "completed" | "waiting" | "blocked"
type TaskPriority = "low" | "medium" | "high" | "urgent"

interface Dependency {
  id: string
  person: string
  task: string
  completed: boolean
}

interface Task {
  id: string
  title: string
  description: string
  type: TaskType
  status: TaskStatus
  priority: TaskPriority
  dueDate?: string
  dependencies: Dependency[]
  notes: string
  folderId: string
  tags: string[]
  estimatedHours?: number
  isStarred: boolean
  createdAt: string
  updatedAt: string
}

interface TaskFolder {
  id: string
  name: string
  color: string
  createdAt: string
}

const statusConfig = {
  todo: { icon: Circle, color: "text-gray-500" },
  "in-progress": { icon: Clock, color: "text-blue-600" },
  completed: { icon: CheckCircle2, color: "text-green-600" },
  waiting: { icon: Pause, color: "text-yellow-600" },
  blocked: { icon: AlertTriangle, color: "text-red-600" },
}

const teamMembers = [
  "Rafik",
  "Sarah Chen",
  "Mike Johnson",
  "Alex Rodriguez",
  "Emma Wilson",
  "David Kim",
  "Lisa Zhang",
  "Tom Brown",
  "Maya Patel",
  "Chris Lee",
]

const folderColors = [
  "bg-blue-100 text-blue-800",
  "bg-green-100 text-green-800",
  "bg-purple-100 text-purple-800",
  "bg-orange-100 text-orange-800",
  "bg-pink-100 text-pink-800",
  "bg-indigo-100 text-indigo-800",
  "bg-red-100 text-red-800",
  "bg-yellow-100 text-yellow-800",
]

const commonTags = ["urgent", "meeting", "review", "bug", "feature", "design", "research", "planning"]

export default function TaskManager() {
  const [folders, setFolders] = useState<TaskFolder[]>([
    { id: "work", name: "Work", color: "bg-blue-100 text-blue-800", createdAt: "2024-01-01" },
    { id: "personal", name: "Personal", color: "bg-green-100 text-green-800", createdAt: "2024-01-01" },
    { id: "side-project", name: "Side Project", color: "bg-purple-100 text-purple-800", createdAt: "2024-01-01" },
  ])

  const [tasks, setTasks] = useState<Task[]>([
    {
      id: "1",
      title: "Design new landing page",
      description: "Create wireframes and mockups for the new product landing page",
      type: "task",
      status: "waiting",
      priority: "high",
      dueDate: "2024-02-15",
      dependencies: [
        { id: "d1", person: "Rafik", task: "Backend API for user data", completed: false },
        { id: "d2", person: "Sarah Chen", task: "Content copy and images", completed: true },
      ],
      notes: "Waiting for backend API before I can complete the user dashboard section.",
      folderId: "work",
      tags: ["design", "urgent"],
      estimatedHours: 8,
      isStarred: true,
      createdAt: "2024-02-01",
      updatedAt: "2024-02-01",
    },
    {
      id: "2",
      title: "Follow up with client feedback",
      description: "Address concerns raised in yesterday's meeting",
      type: "follow-up",
      status: "todo",
      priority: "urgent",
      dueDate: "2024-02-08", // Overdue
      dependencies: [
        { id: "d3", person: "Mike Johnson", task: "Provide detailed requirements document", completed: false },
      ],
      notes: "Need Mike to clarify the specific UX changes they want.",
      folderId: "work",
      tags: ["meeting", "urgent"],
      estimatedHours: 2,
      isStarred: false,
      createdAt: "2024-02-01",
      updatedAt: "2024-02-01",
    },
    {
      id: "3",
      title: "Research competitor pricing",
      description: "Analyze market positioning and pricing strategies",
      type: "note",
      status: "completed",
      priority: "medium",
      dependencies: [],
      notes: "Completed analysis. Found interesting insights about freemium models.",
      folderId: "work",
      tags: ["research"],
      estimatedHours: 4,
      isStarred: false,
      createdAt: "2024-01-28",
      updatedAt: "2024-01-30",
    },
    {
      id: "4",
      title: "Plan weekend trip",
      description: "Research destinations and book accommodation",
      type: "task",
      status: "todo",
      priority: "low",
      dependencies: [],
      notes: "",
      folderId: "personal",
      tags: ["planning"],
      estimatedHours: 3,
      isStarred: false,
      createdAt: "2024-02-01",
      updatedAt: "2024-02-01",
    },
    {
      id: "5",
      title: "Build portfolio website",
      description: "Create a personal portfolio to showcase projects",
      type: "task",
      status: "in-progress",
      priority: "medium",
      dependencies: [],
      notes: "Using Next.js and Tailwind CSS",
      folderId: "side-project",
      tags: ["development"],
      estimatedHours: 20,
      isStarred: true,
      createdAt: "2024-01-25",
      updatedAt: "2024-02-01",
    },
  ])

  const [selectedFolderId, setSelectedFolderId] = useState<string>("work")
  const [selectedTasks, setSelectedTasks] = useState<string[]>([])
  const [searchTerm, setSearchTerm] = useState("")
  const [statusFilter, setStatusFilter] = useState<string>("all")
  const [typeFilter, setTypeFilter] = useState<string>("all")
  const [priorityFilter, setPriorityFilter] = useState<string>("all")
  const [tagFilter, setTagFilter] = useState<string>("all")
  const [sortBy, setSortBy] = useState<string>("updated")
  const [showOverdueOnly, setShowOverdueOnly] = useState(false)
  const [showStarredOnly, setShowStarredOnly] = useState(false)
  const [viewMode, setViewMode] = useState<"all" | "recent">("all")
  const [isDialogOpen, setIsDialogOpen] = useState(false)
  const [isFolderDialogOpen, setIsFolderDialogOpen] = useState(false)
  const [editingTask, setEditingTask] = useState<Task | null>(null)
  const [editingFolder, setEditingFolder] = useState<TaskFolder | null>(null)
  const [editingInline, setEditingInline] = useState<string | null>(null)
  const [quickAddOpen, setQuickAddOpen] = useState(false)
  const [quickAddText, setQuickAddText] = useState("")

  const quickAddRef = useRef<HTMLInputElement>(null)

  const [newTask, setNewTask] = useState({
    title: "",
    description: "",
    type: "task" as TaskType,
    status: "todo" as TaskStatus,
    priority: "medium" as TaskPriority,
    dueDate: "",
    dependencies: [] as Dependency[],
    notes: "",
    folderId: selectedFolderId,
    tags: [] as string[],
    estimatedHours: undefined as number | undefined,
  })

  const [newFolder, setNewFolder] = useState({
    name: "",
    color: folderColors[0],
  })

  const [newDependency, setNewDependency] = useState({ person: "", task: "" })
  const [newTag, setNewTag] = useState("")

  useEffect(() => {
    if (quickAddOpen && quickAddRef.current) {
      quickAddRef.current.focus()
    }
  }, [quickAddOpen])

  useEffect(() => {
    setNewTask((prev) => ({ ...prev, folderId: selectedFolderId }))
  }, [selectedFolderId])

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === "n" && (e.metaKey || e.ctrlKey)) {
        e.preventDefault()
        setQuickAddOpen(true)
      }
      if (e.key === "Escape") {
        setQuickAddOpen(false)
        setEditingInline(null)
        setSelectedTasks([])
      }
      if (e.key === "a" && (e.metaKey || e.ctrlKey)) {
        e.preventDefault()
        const allTaskIds = filteredTasks.map((task) => task.id)
        setSelectedTasks(allTaskIds)
      }
    }

    document.addEventListener("keydown", handleKeyDown)
    return () => document.removeEventListener("keydown", handleKeyDown)
  }, [])

  const selectedFolder = folders.find((f) => f.id === selectedFolderId)
  const folderTasks = tasks.filter((task) => task.folderId === selectedFolderId)

  const isOverdue = (dueDate: string) => {
    return new Date(dueDate) < new Date() && new Date(dueDate).toDateString() !== new Date().toDateString()
  }

  const getRelativeDate = (dateString: string) => {
    const date = new Date(dateString)
    const now = new Date()
    const diffTime = date.getTime() - now.getTime()
    const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24))

    if (diffDays === 0) return "Today"
    if (diffDays === 1) return "Tomorrow"
    if (diffDays === -1) return "Yesterday"
    if (diffDays < -1) return `${Math.abs(diffDays)} days ago`
    if (diffDays > 1) return `In ${diffDays} days`
    return date.toLocaleDateString()
  }

  const allTags = useMemo(() => {
    const taskTags = tasks.flatMap((task) => task.tags)
    return [...new Set([...commonTags, ...taskTags])].sort()
  }, [tasks])

  const filteredTasks = useMemo(() => {
    let filtered = folderTasks.filter((task) => {
      const matchesSearch =
        task.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
        task.description.toLowerCase().includes(searchTerm.toLowerCase()) ||
        task.notes.toLowerCase().includes(searchTerm.toLowerCase()) ||
        task.tags.some((tag) => tag.toLowerCase().includes(searchTerm.toLowerCase())) ||
        task.dependencies.some(
          (dep) =>
            dep.person.toLowerCase().includes(searchTerm.toLowerCase()) ||
            dep.task.toLowerCase().includes(searchTerm.toLowerCase()),
        )
      const matchesStatus = statusFilter === "all" || task.status === statusFilter
      const matchesType = typeFilter === "all" || task.type === typeFilter
      const matchesPriority = priorityFilter === "all" || task.priority === priorityFilter
      const matchesTag = tagFilter === "all" || task.tags.includes(tagFilter)
      const matchesOverdue = !showOverdueOnly || (task.dueDate && isOverdue(task.dueDate))
      const matchesStarred = !showStarredOnly || task.isStarred

      return (
        matchesSearch &&
        matchesStatus &&
        matchesType &&
        matchesPriority &&
        matchesTag &&
        matchesOverdue &&
        matchesStarred
      )
    })

    if (viewMode === "recent") {
      const threeDaysAgo = new Date()
      threeDaysAgo.setDate(threeDaysAgo.getDate() - 3)
      filtered = filtered.filter((task) => new Date(task.updatedAt) > threeDaysAgo)
    }

    // Sort tasks
    filtered.sort((a, b) => {
      switch (sortBy) {
        case "title":
          return a.title.localeCompare(b.title)
        case "priority":
          const priorityOrder = { urgent: 4, high: 3, medium: 2, low: 1 }
          return priorityOrder[b.priority] - priorityOrder[a.priority]
        case "dueDate":
          if (!a.dueDate && !b.dueDate) return 0
          if (!a.dueDate) return 1
          if (!b.dueDate) return -1
          return new Date(a.dueDate).getTime() - new Date(b.dueDate).getTime()
        case "status":
          return a.status.localeCompare(b.status)
        default: // updated
          return new Date(b.updatedAt).getTime() - new Date(a.updatedAt).getTime()
      }
    })

    return filtered
  }, [
    folderTasks,
    searchTerm,
    statusFilter,
    typeFilter,
    priorityFilter,
    tagFilter,
    showOverdueOnly,
    showStarredOnly,
    viewMode,
    sortBy,
  ])

  const parseQuickAdd = (text: string) => {
    let type: TaskType = "task"
    let priority: TaskPriority = "medium"
    let title = text.trim()
    let dependencies: Dependency[] = []
    let tags: string[] = []

    if (title.toLowerCase().startsWith("follow up") || title.toLowerCase().startsWith("followup")) {
      type = "follow-up"
    } else if (title.toLowerCase().startsWith("note:")) {
      type = "note"
      title = title.replace(/^note:\s*/i, "")
    }

    const priorityMatch = title.match(/^(urgent|high|medium|low):\s*/i)
    if (priorityMatch) {
      priority = priorityMatch[1].toLowerCase() as TaskPriority
      title = title.replace(/^(urgent|high|medium|low):\s*/i, "")
    }

    const dependencyMatch = title.match(/^(.+?)\s*-\s*(.+?)\s+needs?\s+(.+)$/i)
    if (dependencyMatch) {
      title = dependencyMatch[1].trim()
      const person = dependencyMatch[2].trim()
      const task = dependencyMatch[3].trim()
      dependencies = [{ id: Date.now().toString(), person, task, completed: false }]
    }

    // Extract tags from #hashtags
    const tagMatches = title.match(/#(\w+)/g)
    if (tagMatches) {
      tags = tagMatches.map((tag) => tag.substring(1))
      title = title.replace(/#\w+/g, "").trim()
    }

    return { type, priority, title, dependencies, tags }
  }

  const handleQuickAdd = () => {
    if (!quickAddText.trim()) return

    const parsed = parseQuickAdd(quickAddText)

    const task: Task = {
      id: Date.now().toString(),
      title: parsed.title,
      description: "",
      type: parsed.type,
      status: parsed.dependencies.length > 0 ? "waiting" : "todo",
      priority: parsed.priority,
      dueDate: "",
      dependencies: parsed.dependencies,
      notes: "",
      folderId: selectedFolderId,
      tags: parsed.tags,
      estimatedHours: undefined,
      isStarred: false,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    }

    setTasks((prev) => [task, ...prev])
    setQuickAddText("")
    setQuickAddOpen(false)
  }

  const handleCreateTask = () => {
    if (!newTask.title.trim()) return

    const task: Task = {
      id: Date.now().toString(),
      ...newTask,
      isStarred: false,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    }

    setTasks((prev) => [task, ...prev])
    setNewTask({
      title: "",
      description: "",
      type: "task",
      status: "todo",
      priority: "medium",
      dueDate: "",
      dependencies: [],
      notes: "",
      folderId: selectedFolderId,
      tags: [],
      estimatedHours: undefined,
    })
    setIsDialogOpen(false)
  }

  const handleCreateFolder = () => {
    if (!newFolder.name.trim()) return

    const folder: TaskFolder = {
      id: Date.now().toString(),
      name: newFolder.name,
      color: newFolder.color,
      createdAt: new Date().toISOString(),
    }

    setFolders((prev) => [...prev, folder])
    setNewFolder({ name: "", color: folderColors[0] })
    setIsFolderDialogOpen(false)
  }

  const handleUpdateTask = (taskId: string, updates: Partial<Task>) => {
    setTasks((prev) =>
      prev.map((task) => (task.id === taskId ? { ...task, ...updates, updatedAt: new Date().toISOString() } : task)),
    )
  }

  const handleBulkUpdate = (updates: Partial<Task>) => {
    selectedTasks.forEach((taskId) => {
      handleUpdateTask(taskId, updates)
    })
    setSelectedTasks([])
  }

  const handleDeleteTask = (taskId: string) => {
    setTasks((prev) => prev.filter((task) => task.id !== taskId))
  }

  const handleBulkDelete = () => {
    setTasks((prev) => prev.filter((task) => !selectedTasks.includes(task.id)))
    setSelectedTasks([])
  }

  const handleDeleteFolder = (folderId: string) => {
    const targetFolderId = folders.find((f) => f.id !== folderId)?.id || "work"
    setTasks((prev) => prev.map((task) => (task.folderId === folderId ? { ...task, folderId: targetFolderId } : task)))
    setFolders((prev) => prev.filter((f) => f.id !== folderId))
    if (selectedFolderId === folderId) {
      setSelectedFolderId(targetFolderId)
    }
  }

  const handleEditTask = (task: Task) => {
    setEditingTask(task)
    setNewTask({
      title: task.title,
      description: task.description,
      type: task.type,
      status: task.status,
      priority: task.priority,
      dueDate: task.dueDate || "",
      dependencies: [...task.dependencies],
      notes: task.notes,
      folderId: task.folderId,
      tags: [...task.tags],
      estimatedHours: task.estimatedHours,
    })
    setIsDialogOpen(true)
  }

  const handleSaveEdit = () => {
    if (!editingTask || !newTask.title.trim()) return

    handleUpdateTask(editingTask.id, {
      title: newTask.title,
      description: newTask.description,
      type: newTask.type,
      status: newTask.status,
      priority: newTask.priority,
      dueDate: newTask.dueDate || undefined,
      dependencies: newTask.dependencies,
      notes: newTask.notes,
      folderId: newTask.folderId,
      tags: newTask.tags,
      estimatedHours: newTask.estimatedHours,
    })

    setEditingTask(null)
    setNewTask({
      title: "",
      description: "",
      type: "task",
      status: "todo",
      priority: "medium",
      dueDate: "",
      dependencies: [],
      notes: "",
      folderId: selectedFolderId,
      tags: [],
      estimatedHours: undefined,
    })
    setIsDialogOpen(false)
  }

  const handleInlineEdit = (taskId: string, field: string, value: string) => {
    handleUpdateTask(taskId, { [field]: value })
    setEditingInline(null)
  }

  const addDependency = () => {
    if (!newDependency.person.trim() || !newDependency.task.trim()) return

    const dependency: Dependency = {
      id: Date.now().toString(),
      person: newDependency.person,
      task: newDependency.task,
      completed: false,
    }

    setNewTask((prev) => ({
      ...prev,
      dependencies: [...prev.dependencies, dependency],
    }))

    setNewDependency({ person: "", task: "" })
  }

  const removeDependency = (dependencyId: string) => {
    setNewTask((prev) => ({
      ...prev,
      dependencies: prev.dependencies.filter((dep) => dep.id !== dependencyId),
    }))
  }

  const addTag = () => {
    if (!newTag.trim() || newTask.tags.includes(newTag.trim())) return

    setNewTask((prev) => ({
      ...prev,
      tags: [...prev.tags, newTag.trim()],
    }))

    setNewTag("")
  }

  const removeTag = (tagToRemove: string) => {
    setNewTask((prev) => ({
      ...prev,
      tags: prev.tags.filter((tag) => tag !== tagToRemove),
    }))
  }

  const toggleDependency = (taskId: string, dependencyId: string) => {
    setTasks((prev) =>
      prev.map((task) => {
        if (task.id === taskId) {
          const updatedDependencies = task.dependencies.map((dep) =>
            dep.id === dependencyId ? { ...dep, completed: !dep.completed } : dep,
          )
          return { ...task, dependencies: updatedDependencies, updatedAt: new Date().toISOString() }
        }
        return task
      }),
    )
  }

  const toggleTaskSelection = (taskId: string) => {
    setSelectedTasks((prev) => (prev.includes(taskId) ? prev.filter((id) => id !== taskId) : [...prev, taskId]))
  }

  const createFollowUp = (originalTask: Task) => {
    const followUpTask: Task = {
      id: Date.now().toString(),
      title: `Follow up: ${originalTask.title}`,
      description: `Follow up on: ${originalTask.description}`,
      type: "follow-up",
      status: "todo",
      priority: originalTask.priority,
      dueDate: "",
      dependencies: [],
      notes: "",
      folderId: originalTask.folderId,
      tags: [...originalTask.tags],
      estimatedHours: undefined,
      isStarred: false,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    }

    setTasks((prev) => [followUpTask, ...prev])
  }

  const duplicateTask = (task: Task) => {
    const duplicatedTask: Task = {
      ...task,
      id: Date.now().toString(),
      title: `${task.title} (Copy)`,
      status: "todo",
      dependencies: task.dependencies.map((dep) => ({ ...dep, id: Date.now().toString() + Math.random() })),
      isStarred: false,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    }

    setTasks((prev) => [duplicatedTask, ...prev])
  }

  const getStatusIcon = (status: TaskStatus) => {
    const Icon = statusConfig[status].icon
    return <Icon className={`w-4 h-4 ${statusConfig[status].color}`} />
  }

  const getPriorityColor = (priority: TaskPriority) => {
    switch (priority) {
      case "urgent":
        return "text-red-600"
      case "high":
        return "text-orange-600"
      case "medium":
        return "text-blue-600"
      case "low":
        return "text-gray-600"
      default:
        return "text-gray-600"
    }
  }

  const getTaskCounts = (folderId: string) => {
    const folderTasks = tasks.filter((task) => task.folderId === folderId)
    const completed = folderTasks.filter((task) => task.status === "completed").length
    const total = folderTasks.length
    const overdue = folderTasks.filter((task) => task.dueDate && isOverdue(task.dueDate)).length
    return { completed, total, overdue }
  }

  const getFolderProgress = (folderId: string) => {
    const { completed, total } = getTaskCounts(folderId)
    return total > 0 ? (completed / total) * 100 : 0
  }

  return (
    <div className="min-h-screen bg-white">
      <div className="max-w-7xl mx-auto p-8">
        {/* Header */}
        <div className="mb-8">
          <div className="flex items-center justify-between">
            <div>
              <h1 className="text-3xl font-light text-gray-900 mb-2">Tasks</h1>
              <p className="text-gray-500">Personal task management</p>
            </div>
            <div className="flex items-center gap-2">
              <Button variant={viewMode === "all" ? "default" : "ghost"} size="sm" onClick={() => setViewMode("all")}>
                <Eye className="w-4 h-4 mr-1" />
                All
              </Button>
              <Button
                variant={viewMode === "recent" ? "default" : "ghost"}
                size="sm"
                onClick={() => setViewMode("recent")}
              >
                <CalendarDays className="w-4 h-4 mr-1" />
                Recent
              </Button>
            </div>
          </div>
          <div className="mt-4 text-sm text-gray-400">⌘N to add task • ⌘A to select all</div>
        </div>

        <div className="flex gap-8">
          {/* Sidebar */}
          <div className="w-64 flex-shrink-0">
            <div className="flex items-center justify-between mb-4">
              <h2 className="text-lg font-medium text-gray-900">Folders</h2>
              <Dialog open={isFolderDialogOpen} onOpenChange={setIsFolderDialogOpen}>
                <DialogTrigger asChild>
                  <Button variant="ghost" size="sm" className="h-8 w-8 p-0">
                    <Plus className="w-4 h-4" />
                  </Button>
                </DialogTrigger>
                <DialogContent className="sm:max-w-md">
                  <DialogHeader>
                    <DialogTitle className="text-xl font-normal">New Folder</DialogTitle>
                  </DialogHeader>
                  <div className="grid gap-4 py-4">
                    <div className="grid gap-2">
                      <Label htmlFor="folderName" className="text-sm text-gray-700">
                        Name
                      </Label>
                      <Input
                        id="folderName"
                        value={newFolder.name}
                        onChange={(e) => setNewFolder((prev) => ({ ...prev, name: e.target.value }))}
                        className="border-gray-200 shadow-none focus-visible:ring-0"
                        placeholder="Folder name..."
                      />
                    </div>
                    <div className="grid gap-2">
                      <Label className="text-sm text-gray-700">Color</Label>
                      <div className="flex gap-2 flex-wrap">
                        {folderColors.map((color) => (
                          <button
                            key={color}
                            onClick={() => setNewFolder((prev) => ({ ...prev, color }))}
                            className={`w-8 h-8 rounded border-2 ${color} ${
                              newFolder.color === color ? "border-gray-400" : "border-transparent"
                            }`}
                          />
                        ))}
                      </div>
                    </div>
                  </div>
                  <div className="flex justify-end gap-2">
                    <Button
                      variant="ghost"
                      onClick={() => {
                        setIsFolderDialogOpen(false)
                        setNewFolder({ name: "", color: folderColors[0] })
                      }}
                    >
                      Cancel
                    </Button>
                    <Button onClick={handleCreateFolder} variant="outline" disabled={!newFolder.name.trim()}>
                      Create
                    </Button>
                  </div>
                </DialogContent>
              </Dialog>
            </div>

            <div className="space-y-2">
              {folders.map((folder) => {
                const { completed, total, overdue } = getTaskCounts(folder.id)
                const progress = getFolderProgress(folder.id)
                return (
                  <div key={folder.id} className="group">
                    <button
                      onClick={() => setSelectedFolderId(folder.id)}
                      className={`w-full flex items-center gap-3 p-3 rounded-lg text-left hover:bg-gray-50 transition-colors ${
                        selectedFolderId === folder.id ? "bg-gray-50" : ""
                      }`}
                    >
                      {selectedFolderId === folder.id ? (
                        <FolderOpen className="w-4 h-4 text-gray-600" />
                      ) : (
                        <Folder className="w-4 h-4 text-gray-600" />
                      )}
                      <div className="flex-1">
                        <div className="flex items-center gap-2">
                          <div className="font-medium text-gray-900">{folder.name}</div>
                          {overdue > 0 && (
                            <Badge className="bg-red-100 text-red-800 text-xs border-0 px-1.5 py-0.5">{overdue}</Badge>
                          )}
                        </div>
                        <div className="text-xs text-gray-500 mb-1">
                          {completed}/{total} completed
                        </div>
                        {total > 0 && <Progress value={progress} className="h-1" />}
                      </div>
                      <Badge className={`${folder.color} text-xs border-0`}>{total}</Badge>
                      {folders.length > 1 && (
                        <DropdownMenu>
                          <DropdownMenuTrigger asChild>
                            <Button
                              variant="ghost"
                              size="sm"
                              className="h-6 w-6 p-0 opacity-0 group-hover:opacity-100"
                              onClick={(e) => e.stopPropagation()}
                            >
                              <MoreHorizontal className="w-3 h-3" />
                            </Button>
                          </DropdownMenuTrigger>
                          <DropdownMenuContent align="end">
                            <DropdownMenuItem onClick={() => handleDeleteFolder(folder.id)} className="text-red-600">
                              Delete
                            </DropdownMenuItem>
                          </DropdownMenuContent>
                        </DropdownMenu>
                      )}
                    </button>
                  </div>
                )
              })}
            </div>
          </div>

          {/* Main Content */}
          <div className="flex-1">
            {/* Folder Header */}
            <div className="mb-6">
              <div className="flex items-center justify-between mb-4">
                <div className="flex items-center gap-3">
                  <Badge className={`${selectedFolder?.color} text-sm border-0 px-3 py-1`}>
                    {selectedFolder?.name}
                  </Badge>
                  <span className="text-sm text-gray-500">{getTaskCounts(selectedFolderId).total} tasks</span>
                  {getTaskCounts(selectedFolderId).overdue > 0 && (
                    <Badge className="bg-red-100 text-red-800 text-sm border-0">
                      {getTaskCounts(selectedFolderId).overdue} overdue
                    </Badge>
                  )}
                </div>
                {selectedTasks.length > 0 && (
                  <div className="flex items-center gap-2">
                    <span className="text-sm text-gray-500">{selectedTasks.length} selected</span>
                    <DropdownMenu>
                      <DropdownMenuTrigger asChild>
                        <Button variant="outline" size="sm">
                          Bulk Actions
                        </Button>
                      </DropdownMenuTrigger>
                      <DropdownMenuContent>
                        <DropdownMenuItem onClick={() => handleBulkUpdate({ status: "completed" })}>
                          Mark Completed
                        </DropdownMenuItem>
                        <DropdownMenuItem onClick={() => handleBulkUpdate({ status: "todo" })}>
                          Mark Todo
                        </DropdownMenuItem>
                        <DropdownMenuItem onClick={() => handleBulkUpdate({ priority: "high" })}>
                          Set High Priority
                        </DropdownMenuItem>
                        <DropdownMenuSeparator />
                        <DropdownMenuItem onClick={handleBulkDelete} className="text-red-600">
                          Delete Selected
                        </DropdownMenuItem>
                      </DropdownMenuContent>
                    </DropdownMenu>
                    <Button variant="ghost" size="sm" onClick={() => setSelectedTasks([])}>
                      Clear
                    </Button>
                  </div>
                )}
              </div>
            </div>

            {/* Quick Add */}
            {quickAddOpen && (
              <div className="mb-6 p-4 border border-gray-200 rounded-lg">
                <div className="flex gap-3">
                  <Input
                    ref={quickAddRef}
                    placeholder="Add task... (e.g., 'High: Design landing page #urgent - Rafik needs backend API')"
                    value={quickAddText}
                    onChange={(e) => setQuickAddText(e.target.value)}
                    onKeyDown={(e) => {
                      if (e.key === "Enter") {
                        handleQuickAdd()
                      }
                    }}
                    className="flex-1 border-0 shadow-none focus-visible:ring-0 text-base"
                  />
                  <Button onClick={handleQuickAdd} disabled={!quickAddText.trim()} variant="ghost" size="sm">
                    Add
                  </Button>
                  <Button variant="ghost" size="sm" onClick={() => setQuickAddOpen(false)}>
                    Cancel
                  </Button>
                </div>
                <div className="mt-2 text-xs text-gray-500">
                  Use #tags, priority prefixes (High:), and dependency format (Task - Person needs something)
                </div>
              </div>
            )}

            {/* Controls */}
            <div className="flex flex-col gap-4 mb-6">
              <div className="flex flex-col sm:flex-row gap-4">
                <div className="relative flex-1">
                  <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-4 h-4" />
                  <Input
                    placeholder="Search tasks, tags, dependencies..."
                    value={searchTerm}
                    onChange={(e) => setSearchTerm(e.target.value)}
                    className="pl-10 border-gray-200 shadow-none focus-visible:ring-0"
                  />
                </div>

                <div className="flex gap-2">
                  <Button onClick={() => setQuickAddOpen(true)} variant="ghost" size="sm">
                    <Zap className="w-4 h-4 mr-1" />
                    Quick
                  </Button>

                  <Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
                    <DialogTrigger asChild>
                      <Button variant="outline" size="sm" className="border-gray-200 bg-transparent">
                        <Plus className="w-4 h-4 mr-1" />
                        Add Task
                      </Button>
                    </DialogTrigger>
                    <DialogContent className="sm:max-w-2xl max-h-[90vh] overflow-y-auto">
                      <DialogHeader>
                        <DialogTitle className="text-xl font-normal">
                          {editingTask ? "Edit Task" : "New Task"}
                        </DialogTitle>
                      </DialogHeader>
                      <div className="grid gap-6 py-4">
                        <div className="grid gap-2">
                          <Label htmlFor="title" className="text-sm text-gray-700">
                            Title
                          </Label>
                          <Input
                            id="title"
                            value={newTask.title}
                            onChange={(e) => setNewTask((prev) => ({ ...prev, title: e.target.value }))}
                            className="border-gray-200 shadow-none focus-visible:ring-0"
                          />
                        </div>

                        <div className="grid gap-2">
                          <Label htmlFor="description" className="text-sm text-gray-700">
                            Description
                          </Label>
                          <Textarea
                            id="description"
                            value={newTask.description}
                            onChange={(e) => setNewTask((prev) => ({ ...prev, description: e.target.value }))}
                            rows={3}
                            className="border-gray-200 shadow-none focus-visible:ring-0 resize-none"
                          />
                        </div>

                        <div className="grid grid-cols-5 gap-4">
                          <div className="grid gap-2">
                            <Label className="text-sm text-gray-700">Folder</Label>
                            <Select
                              value={newTask.folderId}
                              onValueChange={(value) => setNewTask((prev) => ({ ...prev, folderId: value }))}
                            >
                              <SelectTrigger className="border-gray-200 shadow-none">
                                <SelectValue />
                              </SelectTrigger>
                              <SelectContent>
                                {folders.map((folder) => (
                                  <SelectItem key={folder.id} value={folder.id}>
                                    {folder.name}
                                  </SelectItem>
                                ))}
                              </SelectContent>
                            </Select>
                          </div>

                          <div className="grid gap-2">
                            <Label className="text-sm text-gray-700">Type</Label>
                            <Select
                              value={newTask.type}
                              onValueChange={(value: TaskType) => setNewTask((prev) => ({ ...prev, type: value }))}
                            >
                              <SelectTrigger className="border-gray-200 shadow-none">
                                <SelectValue />
                              </SelectTrigger>
                              <SelectContent>
                                <SelectItem value="task">Task</SelectItem>
                                <SelectItem value="note">Note</SelectItem>
                                <SelectItem value="follow-up">Follow-up</SelectItem>
                              </SelectContent>
                            </Select>
                          </div>

                          <div className="grid gap-2">
                            <Label className="text-sm text-gray-700">Status</Label>
                            <Select
                              value={newTask.status}
                              onValueChange={(value: TaskStatus) => setNewTask((prev) => ({ ...prev, status: value }))}
                            >
                              <SelectTrigger className="border-gray-200 shadow-none">
                                <SelectValue />
                              </SelectTrigger>
                              <SelectContent>
                                <SelectItem value="todo">To Do</SelectItem>
                                <SelectItem value="in-progress">In Progress</SelectItem>
                                <SelectItem value="waiting">Waiting</SelectItem>
                                <SelectItem value="blocked">Blocked</SelectItem>
                                <SelectItem value="completed">Completed</SelectItem>
                              </SelectContent>
                            </Select>
                          </div>

                          <div className="grid gap-2">
                            <Label className="text-sm text-gray-700">Priority</Label>
                            <Select
                              value={newTask.priority}
                              onValueChange={(value: TaskPriority) =>
                                setNewTask((prev) => ({ ...prev, priority: value }))
                              }
                            >
                              <SelectTrigger className="border-gray-200 shadow-none">
                                <SelectValue />
                              </SelectTrigger>
                              <SelectContent>
                                <SelectItem value="low">Low</SelectItem>
                                <SelectItem value="medium">Medium</SelectItem>
                                <SelectItem value="high">High</SelectItem>
                                <SelectItem value="urgent">Urgent</SelectItem>
                              </SelectContent>
                            </Select>
                          </div>

                          <div className="grid gap-2">
                            <Label htmlFor="estimatedHours" className="text-sm text-gray-700">
                              Hours
                            </Label>
                            <Input
                              id="estimatedHours"
                              type="number"
                              min="0"
                              step="0.5"
                              value={newTask.estimatedHours || ""}
                              onChange={(e) =>
                                setNewTask((prev) => ({
                                  ...prev,
                                  estimatedHours: e.target.value ? Number.parseFloat(e.target.value) : undefined,
                                }))
                              }
                              className="border-gray-200 shadow-none focus-visible:ring-0"
                            />
                          </div>
                        </div>

                        <div className="grid gap-2">
                          <Label htmlFor="dueDate" className="text-sm text-gray-700">
                            Due Date
                          </Label>
                          <Input
                            id="dueDate"
                            type="date"
                            value={newTask.dueDate}
                            onChange={(e) => setNewTask((prev) => ({ ...prev, dueDate: e.target.value }))}
                            className="border-gray-200 shadow-none focus-visible:ring-0"
                          />
                        </div>

                        {/* Tags */}
                        <div className="grid gap-3">
                          <Label className="text-sm text-gray-700">Tags</Label>
                          <div className="flex gap-2">
                            <Input
                              placeholder="Add tag..."
                              value={newTag}
                              onChange={(e) => setNewTag(e.target.value)}
                              onKeyDown={(e) => {
                                if (e.key === "Enter") {
                                  e.preventDefault()
                                  addTag()
                                }
                              }}
                              className="flex-1 border-gray-200 shadow-none focus-visible:ring-0"
                            />
                            <Button onClick={addTag} disabled={!newTag.trim()} variant="ghost" size="sm">
                              <Plus className="w-4 h-4" />
                            </Button>
                          </div>
                          {newTask.tags.length > 0 && (
                            <div className="flex flex-wrap gap-2">
                              {newTask.tags.map((tag) => (
                                <Badge
                                  key={tag}
                                  variant="outline"
                                  className="text-xs border-gray-200 cursor-pointer hover:bg-red-50 hover:border-red-200"
                                  onClick={() => removeTag(tag)}
                                >
                                  <Tag className="w-3 h-3 mr-1" />
                                  {tag}
                                  <Minus className="w-3 h-3 ml-1" />
                                </Badge>
                              ))}
                            </div>
                          )}
                          <div className="flex flex-wrap gap-1">
                            {commonTags
                              .filter((tag) => !newTask.tags.includes(tag))
                              .slice(0, 6)
                              .map((tag) => (
                                <Button
                                  key={tag}
                                  variant="ghost"
                                  size="sm"
                                  className="h-6 px-2 text-xs text-gray-500 hover:text-gray-700"
                                  onClick={() => setNewTask((prev) => ({ ...prev, tags: [...prev.tags, tag] }))}
                                >
                                  {tag}
                                </Button>
                              ))}
                          </div>
                        </div>

                        {/* Dependencies */}
                        <div className="grid gap-3">
                          <Label className="text-sm text-gray-700">Dependencies</Label>

                          <div className="flex gap-2">
                            <Popover>
                              <PopoverTrigger asChild>
                                <Button
                                  variant="outline"
                                  className="flex-1 justify-start border-gray-200 shadow-none bg-transparent"
                                >
                                  {newDependency.person || "Select person..."}
                                </Button>
                              </PopoverTrigger>
                              <PopoverContent className="w-64 p-0">
                                <Command>
                                  <CommandInput placeholder="Search..." className="border-0" />
                                  <CommandList>
                                    <CommandEmpty>No one found.</CommandEmpty>
                                    <CommandGroup>
                                      {teamMembers.map((member) => (
                                        <CommandItem
                                          key={member}
                                          onSelect={() => setNewDependency((prev) => ({ ...prev, person: member }))}
                                        >
                                          {member}
                                        </CommandItem>
                                      ))}
                                    </CommandGroup>
                                  </CommandList>
                                </Command>
                              </PopoverContent>
                            </Popover>
                            <Input
                              placeholder="What they need to do..."
                              value={newDependency.task}
                              onChange={(e) => setNewDependency((prev) => ({ ...prev, task: e.target.value }))}
                              className="flex-1 border-gray-200 shadow-none focus-visible:ring-0"
                            />
                            <Button
                              onClick={addDependency}
                              disabled={!newDependency.person || !newDependency.task}
                              variant="ghost"
                              size="sm"
                            >
                              <Plus className="w-4 h-4" />
                            </Button>
                          </div>

                          {newTask.dependencies.length > 0 && (
                            <div className="space-y-2 max-h-32 overflow-y-auto">
                              {newTask.dependencies.map((dep) => (
                                <div
                                  key={dep.id}
                                  className="flex items-center gap-3 p-2 border border-gray-200 rounded"
                                >
                                  <div className="flex-1">
                                    <div className="text-sm font-medium">{dep.person}</div>
                                    <div className="text-xs text-gray-600">{dep.task}</div>
                                  </div>
                                  <Button
                                    onClick={() => removeDependency(dep.id)}
                                    variant="ghost"
                                    size="sm"
                                    className="h-6 w-6 p-0"
                                  >
                                    <Minus className="w-3 h-3" />
                                  </Button>
                                </div>
                              ))}
                            </div>
                          )}
                        </div>

                        <div className="grid gap-2">
                          <Label htmlFor="notes" className="text-sm text-gray-700">
                            Notes
                          </Label>
                          <Textarea
                            id="notes"
                            value={newTask.notes}
                            onChange={(e) => setNewTask((prev) => ({ ...prev, notes: e.target.value }))}
                            rows={3}
                            className="border-gray-200 shadow-none focus-visible:ring-0 resize-none"
                          />
                        </div>
                      </div>
                      <div className="flex justify-end gap-2">
                        <Button
                          variant="ghost"
                          onClick={() => {
                            setIsDialogOpen(false)
                            setEditingTask(null)
                            setNewTask({
                              title: "",
                              description: "",
                              type: "task",
                              status: "todo",
                              priority: "medium",
                              dueDate: "",
                              dependencies: [],
                              notes: "",
                              folderId: selectedFolderId,
                              tags: [],
                              estimatedHours: undefined,
                            })
                            setNewDependency({ person: "", task: "" })
                            setNewTag("")
                          }}
                        >
                          Cancel
                        </Button>
                        <Button onClick={editingTask ? handleSaveEdit : handleCreateTask} variant="outline">
                          {editingTask ? "Save" : "Create"}
                        </Button>
                      </div>
                    </DialogContent>
                  </Dialog>
                </div>
              </div>

              {/* Filters */}
              <div className="flex flex-wrap gap-2">
                <Select value={statusFilter} onValueChange={setStatusFilter}>
                  <SelectTrigger className="w-32 border-gray-200 shadow-none">
                    <SelectValue placeholder="Status" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="all">All Status</SelectItem>
                    <SelectItem value="todo">To Do</SelectItem>
                    <SelectItem value="in-progress">In Progress</SelectItem>
                    <SelectItem value="waiting">Waiting</SelectItem>
                    <SelectItem value="blocked">Blocked</SelectItem>
                    <SelectItem value="completed">Completed</SelectItem>
                  </SelectContent>
                </Select>

                <Select value={typeFilter} onValueChange={setTypeFilter}>
                  <SelectTrigger className="w-32 border-gray-200 shadow-none">
                    <SelectValue placeholder="Type" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="all">All Types</SelectItem>
                    <SelectItem value="task">Task</SelectItem>
                    <SelectItem value="note">Note</SelectItem>
                    <SelectItem value="follow-up">Follow-up</SelectItem>
                  </SelectContent>
                </Select>

                <Select value={priorityFilter} onValueChange={setPriorityFilter}>
                  <SelectTrigger className="w-32 border-gray-200 shadow-none">
                    <SelectValue placeholder="Priority" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="all">All Priority</SelectItem>
                    <SelectItem value="low">Low</SelectItem>
                    <SelectItem value="medium">Medium</SelectItem>
                    <SelectItem value="high">High</SelectItem>
                    <SelectItem value="urgent">Urgent</SelectItem>
                  </SelectContent>
                </Select>

                <Select value={tagFilter} onValueChange={setTagFilter}>
                  <SelectTrigger className="w-32 border-gray-200 shadow-none">
                    <SelectValue placeholder="Tags" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="all">All Tags</SelectItem>
                    {allTags.map((tag) => (
                      <SelectItem key={tag} value={tag}>
                        {tag}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>

                <Select value={sortBy} onValueChange={setSortBy}>
                  <SelectTrigger className="w-32 border-gray-200 shadow-none">
                    <SortAsc className="w-4 h-4 mr-2" />
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="updated">Updated</SelectItem>
                    <SelectItem value="title">Title</SelectItem>
                    <SelectItem value="priority">Priority</SelectItem>
                    <SelectItem value="dueDate">Due Date</SelectItem>
                    <SelectItem value="status">Status</SelectItem>
                  </SelectContent>
                </Select>

                <Button
                  variant={showOverdueOnly ? "default" : "ghost"}
                  size="sm"
                  onClick={() => setShowOverdueOnly(!showOverdueOnly)}
                >
                  <AlertTriangle className="w-4 h-4 mr-1" />
                  Overdue
                </Button>

                <Button
                  variant={showStarredOnly ? "default" : "ghost"}
                  size="sm"
                  onClick={() => setShowStarredOnly(!showStarredOnly)}
                >
                  <Star className="w-4 h-4 mr-1" />
                  Starred
                </Button>
              </div>
            </div>

            {/* Task List */}
            <div className="space-y-4">
              {filteredTasks.map((task) => (
                <Card
                  key={task.id}
                  className={`border shadow-none hover:border-gray-300 transition-colors ${
                    selectedTasks.includes(task.id) ? "border-blue-300 bg-blue-50" : "border-gray-200"
                  } ${task.dueDate && isOverdue(task.dueDate) ? "border-l-4 border-l-red-500" : ""}`}
                >
                  <CardContent className="p-6">
                    {/* Header */}
                    <div className="flex items-start justify-between mb-4">
                      <div className="flex items-center gap-3 flex-1">
                        <Checkbox
                          checked={selectedTasks.includes(task.id)}
                          onCheckedChange={() => toggleTaskSelection(task.id)}
                        />
                        {getStatusIcon(task.status)}
                        <div className="flex-1">
                          {editingInline === `${task.id}-title` ? (
                            <Input
                              defaultValue={task.title}
                              onBlur={(e) => handleInlineEdit(task.id, "title", e.target.value)}
                              onKeyDown={(e) => {
                                if (e.key === "Enter") {
                                  handleInlineEdit(task.id, "title", e.currentTarget.value)
                                }
                              }}
                              className="text-lg font-medium border-0 shadow-none focus-visible:ring-0 p-0 h-auto"
                              autoFocus
                            />
                          ) : (
                            <div className="flex items-center gap-2">
                              <h3
                                className="text-lg font-medium text-gray-900 cursor-pointer hover:text-gray-600"
                                onClick={() => setEditingInline(`${task.id}-title`)}
                              >
                                {task.title}
                              </h3>
                              {task.isStarred && <Star className="w-4 h-4 text-yellow-500 fill-current" />}
                            </div>
                          )}
                        </div>
                      </div>
                      <DropdownMenu>
                        <DropdownMenuTrigger asChild>
                          <Button variant="ghost" size="sm" className="h-8 w-8 p-0">
                            <MoreHorizontal className="w-4 h-4" />
                          </Button>
                        </DropdownMenuTrigger>
                        <DropdownMenuContent align="end">
                          <DropdownMenuItem onClick={() => handleUpdateTask(task.id, { isStarred: !task.isStarred })}>
                            <Star className="w-4 h-4 mr-2" />
                            {task.isStarred ? "Unstar" : "Star"}
                          </DropdownMenuItem>
                          <DropdownMenuItem onClick={() => handleEditTask(task)}>
                            <Edit3 className="w-4 h-4 mr-2" />
                            Edit
                          </DropdownMenuItem>
                          <DropdownMenuItem onClick={() => createFollowUp(task)}>
                            <ArrowRight className="w-4 h-4 mr-2" />
                            Follow-up
                          </DropdownMenuItem>
                          <DropdownMenuItem onClick={() => duplicateTask(task)}>
                            <Copy className="w-4 h-4 mr-2" />
                            Duplicate
                          </DropdownMenuItem>
                          <DropdownMenuSeparator />
                          <DropdownMenuItem
                            onClick={() =>
                              handleUpdateTask(task.id, {
                                status: task.status === "completed" ? "todo" : "completed",
                              })
                            }
                          >
                            <CheckCircle2 className="w-4 h-4 mr-2" />
                            {task.status === "completed" ? "Mark Incomplete" : "Mark Complete"}
                          </DropdownMenuItem>
                          <DropdownMenuSeparator />
                          <DropdownMenuItem onClick={() => handleDeleteTask(task.id)} className="text-red-600">
                            <Trash2 className="w-4 h-4 mr-2" />
                            Delete
                          </DropdownMenuItem>
                        </DropdownMenuContent>
                      </DropdownMenu>
                    </div>

                    {/* Description */}
                    {task.description && (
                      <div className="mb-4">
                        {editingInline === `${task.id}-description` ? (
                          <Textarea
                            defaultValue={task.description}
                            onBlur={(e) => handleInlineEdit(task.id, "description", e.target.value)}
                            onKeyDown={(e) => {
                              if (e.key === "Enter" && e.ctrlKey) {
                                handleInlineEdit(task.id, "description", e.currentTarget.value)
                              }
                            }}
                            className="text-sm border-gray-200 shadow-none focus-visible:ring-0 resize-none"
                            rows={2}
                            autoFocus
                          />
                        ) : (
                          <p
                            className="text-sm text-gray-600 cursor-pointer hover:text-gray-800"
                            onClick={() => setEditingInline(`${task.id}-description`)}
                          >
                            {task.description}
                          </p>
                        )}
                      </div>
                    )}

                    {/* Tags */}
                    {task.tags.length > 0 && (
                      <div className="mb-4">
                        <div className="flex flex-wrap gap-1">
                          {task.tags.map((tag) => (
                            <Badge key={tag} variant="outline" className="text-xs border-gray-200">
                              <Tag className="w-3 h-3 mr-1" />
                              {tag}
                            </Badge>
                          ))}
                        </div>
                      </div>
                    )}

                    {/* Dependencies */}
                    {task.dependencies.length > 0 && (
                      <div className="mb-4">
                        <div className="text-sm text-gray-500 mb-2">Waiting for:</div>
                        <div className="space-y-2">
                          {task.dependencies.map((dep) => (
                            <div key={dep.id} className="flex items-center gap-2 text-sm">
                              <button
                                onClick={() => toggleDependency(task.id, dep.id)}
                                className={`w-4 h-4 border rounded flex items-center justify-center ${
                                  dep.completed
                                    ? "bg-green-500 border-green-500 text-white"
                                    : "border-gray-300 hover:border-gray-400"
                                }`}
                              >
                                {dep.completed && <CheckCircle2 className="w-3 h-3" />}
                              </button>
                              <span className={dep.completed ? "line-through text-gray-400" : "text-gray-700"}>
                                {dep.person}: {dep.task}
                              </span>
                            </div>
                          ))}
                        </div>
                      </div>
                    )}

                    {/* Notes */}
                    {task.notes && (
                      <div className="mb-4 p-3 bg-gray-50 rounded border border-gray-200">
                        <div className="text-xs text-gray-500 mb-1">Notes</div>
                        <p className="text-sm text-gray-700">{task.notes}</p>
                      </div>
                    )}

                    {/* Footer */}
                    <div className="flex items-center justify-between text-sm text-gray-500">
                      <div className="flex items-center gap-4">
                        <Badge variant="outline" className="text-xs border-gray-200">
                          {task.type}
                        </Badge>
                        <Badge
                          variant="outline"
                          className={`text-xs border-gray-200 cursor-pointer hover:bg-gray-50 ${getPriorityColor(
                            task.priority,
                          )}`}
                          onClick={() => {
                            const priorities: TaskPriority[] = ["low", "medium", "high", "urgent"]
                            const currentIndex = priorities.indexOf(task.priority)
                            const nextPriority = priorities[(currentIndex + 1) % priorities.length]
                            handleUpdateTask(task.id, { priority: nextPriority })
                          }}
                        >
                          {task.priority}
                        </Badge>
                        {task.estimatedHours && (
                          <div className="flex items-center gap-1">
                            <Timer className="w-3 h-3" />
                            <span>{task.estimatedHours}h</span>
                          </div>
                        )}
                        {task.dueDate && (
                          <div className="flex items-center gap-1">
                            <Calendar className="w-3 h-3" />
                            <span
                              className={isOverdue(task.dueDate) ? "text-red-600 font-medium" : ""}
                              title={new Date(task.dueDate).toLocaleDateString()}
                            >
                              {getRelativeDate(task.dueDate)}
                            </span>
                          </div>
                        )}
                      </div>
                      <div className="text-xs">{new Date(task.updatedAt).toLocaleDateString()}</div>
                    </div>
                  </CardContent>
                </Card>
              ))}
            </div>

            {/* Empty State */}
            {filteredTasks.length === 0 && (
              <div className="text-center py-16">
                <div className="w-16 h-16 bg-gray-100 rounded-full flex items-center justify-center mx-auto mb-4">
                  {folderTasks.length === 0 ? (
                    <Archive className="w-8 h-8 text-gray-400" />
                  ) : (
                    <Filter className="w-8 h-8 text-gray-400" />
                  )}
                </div>
                <h3 className="text-lg font-medium text-gray-900 mb-2">
                  {folderTasks.length === 0 ? "No tasks in this folder" : "No tasks match your filters"}
                </h3>
                <p className="text-gray-500 mb-6">
                  {folderTasks.length === 0
                    ? "Create your first task to get started"
                    : "Try adjusting your search or filter criteria"}
                </p>
                <Button onClick={() => setQuickAddOpen(true)} variant="outline" size="sm">
                  <Plus className="w-4 h-4 mr-1" />
                  Add Task
                </Button>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  )
}
