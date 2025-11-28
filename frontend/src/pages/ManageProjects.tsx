import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { useNavigate } from "react-router-dom";
import { ArrowLeft, Loader2, Plus, Edit, Trash2, Star, X } from "lucide-react";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { useState, useEffect } from "react";
import { apiClient } from "@/lib/api";
import { toast } from "sonner";

interface Project {
  id: string;
  title: string;
  description: string;
  subject_markdown: string;
  star_reward: number;
  created_at: string;
}

const ManageProjects = () => {
  const navigate = useNavigate();
  const [projects, setProjects] = useState<Project[]>([]);
  const [loading, setLoading] = useState(true);
  const [dialogOpen, setDialogOpen] = useState(false);
  const [deleteDialogOpen, setDeleteDialogOpen] = useState(false);
  const [editingProject, setEditingProject] = useState<Project | null>(null);
  const [deletingProject, setDeletingProject] = useState<Project | null>(null);
  const [submitting, setSubmitting] = useState(false);
  const [projectModules, setProjectModules] = useState<any[]>([]);

  const [formData, setFormData] = useState({
    title: "",
    description: "",
    subject_markdown: "",
    star_reward: 0,
  });

  useEffect(() => {
    fetchProjects();
  }, []);

  const fetchProjects = async () => {
    try {
      const data = await apiClient.getProjects();
      setProjects(data.projects || []);
    } catch (error: any) {
      console.error('Failed to fetch projects:', error);
      toast.error('Failed to load projects');
    } finally {
      setLoading(false);
    }
  };

  const openCreateDialog = () => {
    setEditingProject(null);
    setFormData({
      title: "",
      description: "",
      subject_markdown: "",
      star_reward: 0,
    });
    setProjectModules([]);
    setDialogOpen(true);
  };

  const openEditDialog = (project: Project) => {
    setEditingProject(project);
    setFormData({
      title: project.title,
      description: project.description || "",
      subject_markdown: project.subject_markdown || "",
      star_reward: project.star_reward,
    });
    // Load modules for this project so admin can edit module descriptions
    apiClient.getProjectModules(project.id)
      .then((res) => {
        setProjectModules(res.modules || []);
      })
      .catch((err) => {
        console.error('Failed to load project modules:', err);
        toast.error('Failed to load project modules');
        setProjectModules([]);
      });
    setDialogOpen(true);
  };

  const openDeleteDialog = (project: Project) => {
    setDeletingProject(project);
    setDeleteDialogOpen(true);
  };

  const handleAddModule = () => {
    const newModule = {
      id: `temp-${Date.now()}`,
      title: '',
      description_markdown: '# Module Title\n\nModule description here...',
      display_order: projectModules.length + 1,
      isNew: true,
    };
    setProjectModules([...projectModules, newModule]);
  };

  const handleDeleteModule = (moduleId: string) => {
    setProjectModules((prev) =>
      prev.map((mod) =>
        mod.id === moduleId ? { ...mod, isDeleted: true } : mod
      )
    );
  };

  const handleUpdateModuleTitle = (moduleId: string, title: string) => {
    setProjectModules((prev) =>
      prev.map((mod) => (mod.id === moduleId ? { ...mod, title } : mod))
    );
  };

  const handleUpdateModuleMarkdown = (moduleId: string, markdown: string) => {
    setProjectModules((prev) =>
      prev.map((mod) =>
        mod.id === moduleId ? { ...mod, description_markdown: markdown } : mod
      )
    );
  };

  const handleSubmit = async () => {
    if (!formData.title) {
      toast.error('Title is required');
      return;
    }

    setSubmitting(true);
    try {
      let projectId = editingProject?.id;

      if (editingProject) {
        await apiClient.updateProject(editingProject.id, formData);
        toast.success('Project updated successfully!');
      } else {
        const result = await apiClient.createProject(formData);
        projectId = result.project.id;
        toast.success('Project created successfully!');
      }

      // Handle module operations (create, update, delete)
      if (projectId && projectModules.length > 0) {
        for (const mod of projectModules) {
          try {
            if (mod.isNew) {
              // Create new module
              await apiClient.createModule(projectId, {
                title: mod.title,
                description_markdown: mod.description_markdown,
                display_order: mod.display_order,
              });
            } else if (mod.isDeleted) {
              // Delete module
              await apiClient.deleteModule(mod.id);
            } else {
              // Update existing module
              await apiClient.updateModule(mod.id, { 
                title: mod.title,
                description_markdown: mod.description_markdown 
              });
            }
          } catch (err) {
            console.error(`Failed to process module ${mod.title}:`, err);
            // Continue with other modules
          }
        }
      }

      setDialogOpen(false);
      await fetchProjects();
    } catch (error: any) {
      console.error('Failed to save project:', error);
      toast.error(error.message || 'Failed to save project');
    } finally {
      setSubmitting(false);
    }
  };

  const handleDelete = async () => {
    if (!deletingProject) return;

    setSubmitting(true);
    try {
      await apiClient.deleteProject(deletingProject.id);
      toast.success('Project deleted successfully!');
      setDeleteDialogOpen(false);
      await fetchProjects();
    } catch (error: any) {
      console.error('Failed to delete project:', error);
      toast.error(error.message || 'Failed to delete project');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="min-h-screen bg-background">
      <header className="bg-card border-b sticky top-0 z-50">
        <div className="container mx-auto px-6 py-4">
          <div className="flex justify-between items-center">
            <div>
              <h1 className="text-2xl font-bold">Manage Projects</h1>
              <p className="text-sm text-muted-foreground">
                {loading ? 'Loading...' : `${projects.length} project${projects.length !== 1 ? 's' : ''}`}
              </p>
            </div>
            <div className="flex gap-2">
              <Button onClick={openCreateDialog}>
                <Plus className="w-4 h-4 mr-2" />
                Create Project
              </Button>
              <Button variant="ghost" onClick={() => navigate("/admin")}>
                <ArrowLeft className="w-4 h-4 mr-2" />
                Back to Dashboard
              </Button>
            </div>
          </div>
        </div>
      </header>

      <main className="container mx-auto px-6 py-8">
        <div className="max-w-7xl mx-auto">
          {loading ? (
            <div className="flex justify-center py-12">
              <Loader2 className="w-16 h-16 animate-spin" />
            </div>
          ) : projects.length === 0 ? (
            <Card className="border-2">
              <CardContent className="py-16 text-center">
                <p className="text-muted-foreground mb-4">No projects created yet</p>
                <Button onClick={openCreateDialog}>
                  <Plus className="w-4 h-4 mr-2" />
                  Create First Project
                </Button>
              </CardContent>
            </Card>
          ) : (
            <Card className="border-2">
              <CardHeader>
                <CardTitle className="text-2xl">All Projects</CardTitle>
                <CardDescription>Manage projects for the Makina-Masters Integration Platform</CardDescription>
              </CardHeader>
              <CardContent>
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead>Title</TableHead>
                      <TableHead>Description</TableHead>
                      <TableHead>Stars</TableHead>
                      <TableHead>Created</TableHead>
                      <TableHead className="text-right">Actions</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {projects.map((project) => (
                      <TableRow key={project.id}>
                        <TableCell className="font-medium">{project.title}</TableCell>
                        <TableCell className="max-w-md truncate text-muted-foreground">
                          {project.description || 'No description'}
                        </TableCell>
                        <TableCell>
                          <div className="flex items-center gap-1">
                            <Star className="w-4 h-4 fill-yellow-500 text-yellow-500" />
                            {project.star_reward}
                          </div>
                        </TableCell>
                        <TableCell className="text-muted-foreground">
                          {new Date(project.created_at).toLocaleDateString()}
                        </TableCell>
                        <TableCell className="text-right">
                          <div className="flex justify-end gap-2">
                            <Button
                              variant="outline"
                              size="sm"
                              onClick={() => openEditDialog(project)}
                            >
                              <Edit className="w-4 h-4 mr-1" />
                              Edit
                            </Button>
                            <Button
                              variant="destructive"
                              size="sm"
                              onClick={() => openDeleteDialog(project)}
                            >
                              <Trash2 className="w-4 h-4 mr-1" />
                              Delete
                            </Button>
                          </div>
                        </TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              </CardContent>
            </Card>
          )}
        </div>
      </main>

      {/* Create/Edit Dialog */}
      <Dialog open={dialogOpen} onOpenChange={setDialogOpen}>
        <DialogContent className="max-w-3xl max-h-[90vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle>{editingProject ? 'Edit Project' : 'Create New Project'}</DialogTitle>
            <DialogDescription>
              {editingProject
                ? 'Update project details and module descriptions'
                : 'Add a new project to the platform'}
            </DialogDescription>
          </DialogHeader>
          <div className="grid gap-4 py-4">
            <div className="grid gap-2">
              <Label htmlFor="title">Title *</Label>
              <Input
                id="title"
                value={formData.title}
                onChange={(e) => setFormData({ ...formData, title: e.target.value })}
                placeholder="e.g., Libft"
              />
            </div>
            <div className="grid gap-2">
              <Label htmlFor="description">Description</Label>
              <Textarea
                id="description"
                value={formData.description}
                onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                placeholder="Brief description of the project"
                rows={2}
              />
            </div>
            <div className="grid gap-2">
              <Label htmlFor="star_reward">Star Reward</Label>
              <Input
                id="star_reward"
                type="number"
                value={formData.star_reward}
                onChange={(e) => setFormData({ ...formData, star_reward: parseInt(e.target.value) || 0 })}
                min="0"
              />
            </div>
            <div className="grid gap-2">
              <Label htmlFor="subject_markdown">Subject (Markdown)</Label>
              <Textarea
                id="subject_markdown"
                value={formData.subject_markdown}
                onChange={(e) => setFormData({ ...formData, subject_markdown: e.target.value })}
                placeholder="Full project subject in markdown format..."
                rows={10}
                className="font-mono text-sm"
              />
            </div>

            {/* Module Management Section */}
            <div className="grid gap-2 border-t pt-4">
              <div className="flex justify-between items-center">
                <Label className="text-lg font-semibold">Modules</Label>
                <Button
                  type="button"
                  variant="outline"
                  size="sm"
                  onClick={handleAddModule}
                >
                  <Plus className="w-4 h-4 mr-1" />
                  Add Module
                </Button>
              </div>

              {projectModules.filter((mod) => !mod.isDeleted).length === 0 && (
                <p className="text-sm text-muted-foreground">
                  No modules yet. Click "Add Module" to create one.
                </p>
              )}

              <div className="grid gap-4">
                {projectModules
                  .filter((mod) => !mod.isDeleted)
                  .map((mod, index) => (
                    <div key={mod.id} className="border rounded-lg p-4 grid gap-3">
                      <div className="flex justify-between items-start">
                        <div className="flex-1 grid gap-2">
                          <div className="flex items-center gap-2">
                            <span className="text-xs font-mono text-muted-foreground">
                              #{index + 1}
                            </span>
                            <Input
                              value={mod.title}
                              onChange={(e) => handleUpdateModuleTitle(mod.id, e.target.value)}
                              placeholder="Module title..."
                              className="flex-1"
                            />
                          </div>
                        </div>
                        <Button
                          type="button"
                          variant="ghost"
                          size="sm"
                          onClick={() => handleDeleteModule(mod.id)}
                          className="ml-2"
                        >
                          <X className="w-4 h-4" />
                        </Button>
                      </div>
                      <Textarea
                        value={mod.description_markdown}
                        onChange={(e) => handleUpdateModuleMarkdown(mod.id, e.target.value)}
                        rows={6}
                        className="font-mono text-sm"
                        placeholder="Module markdown content..."
                      />
                    </div>
                  ))}
              </div>
            </div>
          </div>
          <DialogFooter>
            <Button
              variant="outline"
              onClick={() => setDialogOpen(false)}
              disabled={submitting}
            >
              Cancel
            </Button>
            <Button
              onClick={handleSubmit}
              disabled={submitting}
            >
              {submitting && <Loader2 className="w-4 h-4 mr-2 animate-spin" />}
              {editingProject ? 'Update Project' : 'Create Project'}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Delete Confirmation Dialog */}
      <AlertDialog open={deleteDialogOpen} onOpenChange={setDeleteDialogOpen}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Are you sure?</AlertDialogTitle>
            <AlertDialogDescription>
              This will permanently delete the project "{deletingProject?.title}".
              All associated submissions will also be deleted. This action cannot be undone.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel disabled={submitting}>Cancel</AlertDialogCancel>
            <AlertDialogAction
              onClick={handleDelete}
              disabled={submitting}
              className="bg-destructive text-destructive-foreground hover:bg-destructive/90"
            >
              {submitting && <Loader2 className="w-4 h-4 mr-2 animate-spin" />}
              Delete Project
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  );
};

export default ManageProjects;
