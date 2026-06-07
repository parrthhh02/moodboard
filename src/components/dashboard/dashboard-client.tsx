"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { signOut } from "next-auth/react";
import {
  Plus,
  Sparkles,
  LayoutGrid,
  LogOut,
  MoreVertical,
  Trash2,
  ExternalLink,
  Settings,
  Globe,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent } from "@/components/ui/card";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { BOARD_TEMPLATES } from "@/lib/constants";
import { toast } from "sonner";

interface Board {
  id: string;
  title: string;
  description: string | null;
  thumbnail: string | null;
  updatedAt: string;
}

interface DashboardClientProps {
  boards: Board[];
  userName: string;
  aiCredits: number;
  plan: string;
}

export function DashboardClient({
  boards: initialBoards,
  userName,
  aiCredits,
  plan,
}: DashboardClientProps) {
  const router = useRouter();
  const [boards, setBoards] = useState(initialBoards);
  const [creating, setCreating] = useState(false);
  const [dialogOpen, setDialogOpen] = useState(false);
  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [selectedTemplate, setSelectedTemplate] = useState("blank");

  const createBoard = async () => {
    if (!title.trim()) {
      toast.error("Board title is required");
      return;
    }

    setCreating(true);
    try {
      const res = await fetch("/api/boards", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          title,
          description,
          templateId: selectedTemplate,
        }),
      });

      const data = await res.json();
      if (!res.ok) throw new Error(data.error);

      toast.success("Board created!");
      setDialogOpen(false);
      setTitle("");
      setDescription("");
      router.push(`/board/${data.id}`);
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Failed to create board");
    } finally {
      setCreating(false);
    }
  };

  const deleteBoard = async (id: string) => {
    try {
      const res = await fetch(`/api/boards/${id}`, { method: "DELETE" });
      if (!res.ok) throw new Error("Delete failed");
      setBoards(boards.filter((b) => b.id !== id));
      toast.success("Board deleted");
    } catch {
      toast.error("Failed to delete board");
    }
  };

  return (
    <div className="min-h-screen bg-muted/20">
      <header className="border-b bg-background/80 backdrop-blur-lg sticky top-0 z-40">
        <div className="mx-auto flex h-16 max-w-7xl items-center justify-between px-4 sm:px-6">
          <Link href="/dashboard" className="flex items-center gap-2 font-semibold">
            <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-gradient-to-br from-violet-600 to-indigo-600">
              <Sparkles className="h-4 w-4 text-white" />
            </div>
            MoodBoard AI
          </Link>

          <div className="flex items-center gap-4">
            <Link href="/gallery">
              <Button variant="ghost" size="sm">
                <Globe className="h-4 w-4 mr-1" />
                Gallery
              </Button>
            </Link>
            <Link href="/settings">
              <Button variant="ghost" size="sm">
                <Settings className="h-4 w-4 mr-1" />
                Settings
              </Button>
            </Link>
            <Badge variant="secondary">{plan} Plan</Badge>
            <Badge variant="outline" className="text-violet-600 border-violet-200">
              {aiCredits} AI credits
            </Badge>
            <DropdownMenu>
              <DropdownMenuTrigger>
                <Button variant="ghost" size="sm">
                  {userName}
                </Button>
              </DropdownMenuTrigger>
              <DropdownMenuContent align="end">
                <DropdownMenuItem onClick={() => signOut({ callbackUrl: "/" })}>
                  <LogOut className="h-4 w-4 mr-2" />
                  Sign out
                </DropdownMenuItem>
              </DropdownMenuContent>
            </DropdownMenu>
          </div>
        </div>
      </header>

      <main className="mx-auto max-w-7xl px-4 sm:px-6 py-8">
        <div className="flex items-center justify-between mb-8">
          <div>
            <h1 className="text-2xl font-bold">My Boards</h1>
            <p className="text-muted-foreground text-sm mt-1">
              {boards.length} board{boards.length !== 1 ? "s" : ""}
            </p>
          </div>

          <Dialog open={dialogOpen} onOpenChange={setDialogOpen}>
            <DialogTrigger>
              <Button className="bg-gradient-to-r from-violet-600 to-indigo-600 hover:from-violet-700 hover:to-indigo-700">
                <Plus className="h-4 w-4 mr-2" />
                New Board
              </Button>
            </DialogTrigger>
            <DialogContent className="max-w-lg">
              <DialogHeader>
                <DialogTitle>Create New Mood Board</DialogTitle>
              </DialogHeader>
              <div className="space-y-4 mt-2">
                <div className="space-y-2">
                  <Label>Title</Label>
                  <Input
                    placeholder="Brand Identity 2026"
                    value={title}
                    onChange={(e) => setTitle(e.target.value)}
                  />
                </div>
                <div className="space-y-2">
                  <Label>Description (optional)</Label>
                  <Textarea
                    placeholder="Visual direction for the new brand..."
                    value={description}
                    onChange={(e) => setDescription(e.target.value)}
                  />
                </div>
                <div className="space-y-2">
                  <Label>Template</Label>
                  <div className="grid grid-cols-2 gap-2 max-h-48 overflow-y-auto">
                    {BOARD_TEMPLATES.map((t) => (
                      <button
                        key={t.id}
                        onClick={() => setSelectedTemplate(t.id)}
                        className={`p-3 rounded-lg border text-left text-sm transition-all ${
                          selectedTemplate === t.id
                            ? "border-violet-500 ring-1 ring-violet-500 bg-violet-50"
                            : "hover:bg-muted/50"
                        }`}
                      >
                        <div
                          className="h-8 rounded mb-2"
                          style={{ background: t.thumbnail }}
                        />
                        <p className="font-medium text-xs">{t.name}</p>
                      </button>
                    ))}
                  </div>
                </div>
                <Button
                  className="w-full bg-gradient-to-r from-violet-600 to-indigo-600"
                  onClick={createBoard}
                  disabled={creating}
                >
                  Create Board
                </Button>
              </div>
            </DialogContent>
          </Dialog>
        </div>

        {boards.length === 0 ? (
          <div className="text-center py-20">
            <LayoutGrid className="h-12 w-12 text-muted-foreground mx-auto mb-4" />
            <h2 className="text-xl font-semibold">No boards yet</h2>
            <p className="text-muted-foreground mt-2 mb-6">
              Create your first mood board to get started
            </p>
            <Button
              onClick={() => setDialogOpen(true)}
              className="bg-gradient-to-r from-violet-600 to-indigo-600"
            >
              <Plus className="h-4 w-4 mr-2" />
              Create Your First Board
            </Button>
          </div>
        ) : (
          <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-6">
            {boards.map((board) => (
              <Card key={board.id} className="group overflow-hidden hover:shadow-lg transition-all">
                <Link href={`/board/${board.id}`}>
                  <div
                    className="h-40 flex items-center justify-center"
                    style={{
                      background:
                        board.thumbnail ||
                        "linear-gradient(135deg, #667eea 0%, #764ba2 100%)",
                    }}
                  >
                    <LayoutGrid className="h-8 w-8 text-white/60" />
                  </div>
                </Link>
                <CardContent className="p-4">
                  <div className="flex items-start justify-between">
                    <div className="flex-1 min-w-0">
                      <Link href={`/board/${board.id}`}>
                        <h3 className="font-semibold truncate hover:text-violet-600 transition-colors">
                          {board.title}
                        </h3>
                      </Link>
                      {board.description && (
                        <p className="text-sm text-muted-foreground truncate mt-1">
                          {board.description}
                        </p>
                      )}
                      <p className="text-xs text-muted-foreground mt-2">
                        Updated {new Date(board.updatedAt).toLocaleDateString()}
                      </p>
                    </div>
                    <DropdownMenu>
                      <DropdownMenuTrigger>
                        <Button variant="ghost" size="sm" className="h-8 w-8 p-0">
                          <MoreVertical className="h-4 w-4" />
                        </Button>
                      </DropdownMenuTrigger>
                      <DropdownMenuContent align="end">
                        <DropdownMenuItem
                          onClick={() => router.push(`/board/${board.id}`)}
                        >
                          <ExternalLink className="h-4 w-4 mr-2" />
                          Open
                        </DropdownMenuItem>
                        <DropdownMenuItem
                          className="text-destructive"
                          onClick={() => deleteBoard(board.id)}
                        >
                          <Trash2 className="h-4 w-4 mr-2" />
                          Delete
                        </DropdownMenuItem>
                      </DropdownMenuContent>
                    </DropdownMenu>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        )}
      </main>
    </div>
  );
}
