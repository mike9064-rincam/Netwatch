import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Plus } from "lucide-react";
import { useState } from "react";

interface AddServiceDialogProps {
  onAdd?: (service: {
    name: string;
    type: string;
    url: string;
    interval: number;
  }) => void;
}

export function AddServiceDialog({ onAdd }: AddServiceDialogProps) {
  const [open, setOpen] = useState(false);
  const [name, setName] = useState("");
  const [type, setType] = useState("web");
  const [url, setUrl] = useState("");
  const [interval, setInterval] = useState("60");

  const handleAdd = () => {
    console.log("Adding service:", { name, type, url, interval: parseInt(interval) });
    onAdd?.({ name, type, url, interval: parseInt(interval) });
    setOpen(false);
    setName("");
    setUrl("");
    setInterval("60");
  };

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>
        <Button data-testid="button-add-service">
          <Plus className="h-4 w-4 mr-2" />
          Add Service
        </Button>
      </DialogTrigger>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>Add New Service</DialogTitle>
          <DialogDescription>
            Configure a new service to monitor its availability and performance.
          </DialogDescription>
        </DialogHeader>
        <div className="space-y-4 py-4">
          <div className="space-y-2">
            <Label htmlFor="name">Service Name</Label>
            <Input
              id="name"
              placeholder="My Web Server"
              value={name}
              onChange={(e) => setName(e.target.value)}
              data-testid="input-service-name"
            />
          </div>
          <div className="space-y-2">
            <Label htmlFor="type">Service Type</Label>
            <Select value={type} onValueChange={setType}>
              <SelectTrigger id="type" data-testid="select-service-type">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="web">Web Service</SelectItem>
                <SelectItem value="server">Server</SelectItem>
                <SelectItem value="database">Database</SelectItem>
                <SelectItem value="api">API</SelectItem>
              </SelectContent>
            </Select>
          </div>
          <div className="space-y-2">
            <Label htmlFor="url">URL or IP Address</Label>
            <Input
              id="url"
              placeholder="https://example.com or 192.168.1.100"
              value={url}
              onChange={(e) => setUrl(e.target.value)}
              data-testid="input-service-url"
            />
          </div>
          <div className="space-y-2">
            <Label htmlFor="interval">Check Interval (seconds)</Label>
            <Select value={interval} onValueChange={setInterval}>
              <SelectTrigger id="interval" data-testid="select-interval">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="30">30 seconds</SelectItem>
                <SelectItem value="60">1 minute</SelectItem>
                <SelectItem value="300">5 minutes</SelectItem>
                <SelectItem value="600">10 minutes</SelectItem>
              </SelectContent>
            </Select>
          </div>
        </div>
        <div className="flex gap-3">
          <Button
            variant="outline"
            className="flex-1"
            onClick={() => setOpen(false)}
            data-testid="button-cancel-add"
          >
            Cancel
          </Button>
          <Button
            className="flex-1"
            onClick={handleAdd}
            disabled={!name || !url}
            data-testid="button-confirm-add"
          >
            Add Service
          </Button>
        </div>
      </DialogContent>
    </Dialog>
  );
}
