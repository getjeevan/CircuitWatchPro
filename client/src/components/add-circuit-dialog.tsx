import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from "@/components/ui/form";
import { Input } from "@/components/ui/input";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { zodResolver } from "@hookform/resolvers/zod";
import { useForm } from "react-hook-form";
import { z } from "zod";
import { Plus } from "lucide-react";
import { useState } from "react";
import { useToast } from "@/hooks/use-toast";
import { useCreateCircuit } from "@/hooks/use-api";

const formSchema = z.object({
  name: z.string().min(2, {
    message: "Device name must be at least 2 characters.",
  }),
  location: z.string().min(2, {
    message: "Location is required.",
  }),
  deviceType: z.enum(["Cisco Router", "Meraki MX"]),
  ipAddress: z.string().min(7, {
    message: "IP address is required.",
  }),
  uplink: z.enum(["MPLS", "Internet", "LTE"]),
  bandwidth: z.coerce.number().min(1, {
    message: "Bandwidth must be at least 1 Mbps.",
  }),
  snmpCommunity: z.string().optional(),
  snmpVersion: z.string().optional(),
  merakiNetworkId: z.string().optional(),
  merakiDeviceSerial: z.string().optional(),
});

export default function AddCircuitDialog() {
  const [open, setOpen] = useState(false);
  const { toast } = useToast();
  const createCircuitMutation = useCreateCircuit();
  
  const form = useForm<z.infer<typeof formSchema>>({
    resolver: zodResolver(formSchema),
    defaultValues: {
      name: "",
      location: "",
      deviceType: "Cisco Router",
      ipAddress: "",
      uplink: "MPLS",
      bandwidth: 100,
      snmpCommunity: "public",
      snmpVersion: "2c",
    },
  });

  function onSubmit(values: z.infer<typeof formSchema>) {
    createCircuitMutation.mutate(values as any, {
      onSuccess: () => {
        toast({
          title: "Circuit Added",
          description: `${values.name} has been successfully added to monitoring.`,
        });
        setOpen(false);
        form.reset();
      },
      onError: () => {
        toast({
          title: "Error",
          description: "Failed to add circuit. Please try again.",
          variant: "destructive",
        });
      },
    });
  }

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>
        <Button className="gap-2">
          <Plus className="h-4 w-4" />
          Add Circuit
        </Button>
      </DialogTrigger>
      <DialogContent className="sm:max-w-[500px] max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle>Add New Circuit</DialogTitle>
          <DialogDescription>
            Enter the details for the new WAN circuit to monitor.
          </DialogDescription>
        </DialogHeader>
        <Form {...form}>
          <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
            <FormField
              control={form.control}
              name="name"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Device Name</FormLabel>
                  <FormControl>
                    <Input placeholder="NY-RTR-001" {...field} />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />
            <FormField
              control={form.control}
              name="location"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Location</FormLabel>
                  <FormControl>
                    <Input placeholder="New York, NY" {...field} />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />
            <div className="grid grid-cols-2 gap-4">
              <FormField
                control={form.control}
                name="deviceType"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Device Type</FormLabel>
                    <Select onValueChange={field.onChange} defaultValue={field.value}>
                      <FormControl>
                        <SelectTrigger>
                          <SelectValue placeholder="Select type" />
                        </SelectTrigger>
                      </FormControl>
                      <SelectContent>
                        <SelectItem value="Cisco Router">Cisco Router</SelectItem>
                        <SelectItem value="Meraki MX">Meraki MX</SelectItem>
                      </SelectContent>
                    </Select>
                    <FormMessage />
                  </FormItem>
                )}
              />
              <FormField
                control={form.control}
                name="uplink"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Uplink Type</FormLabel>
                    <Select onValueChange={field.onChange} defaultValue={field.value}>
                      <FormControl>
                        <SelectTrigger>
                          <SelectValue placeholder="Select uplink" />
                        </SelectTrigger>
                      </FormControl>
                      <SelectContent>
                        <SelectItem value="MPLS">MPLS</SelectItem>
                        <SelectItem value="Internet">Internet</SelectItem>
                        <SelectItem value="LTE">LTE</SelectItem>
                      </SelectContent>
                    </Select>
                    <FormMessage />
                  </FormItem>
                )}
              />
            </div>
            <FormField
              control={form.control}
              name="ipAddress"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>IP Address</FormLabel>
                  <FormControl>
                    <Input placeholder="10.0.0.1" {...field} />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />
            <FormField
              control={form.control}
              name="bandwidth"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Bandwidth (Mbps)</FormLabel>
                  <FormControl>
                    <Input type="number" {...field} />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />
            
            {/* SNMP Credentials for Cisco Router */}
            {form.watch("deviceType") === "Cisco Router" && (
              <>
                <div className="pt-2 border-t">
                  <h3 className="text-sm font-medium mb-3">SNMP Credentials</h3>
                  <div className="space-y-3">
                    <FormField
                      control={form.control}
                      name="snmpCommunity"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel>SNMP Community String</FormLabel>
                          <FormControl>
                            <Input placeholder="public" {...field} />
                          </FormControl>
                          <FormMessage />
                        </FormItem>
                      )}
                    />
                    <FormField
                      control={form.control}
                      name="snmpVersion"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel>SNMP Version</FormLabel>
                          <Select onValueChange={field.onChange} defaultValue={field.value}>
                            <FormControl>
                              <SelectTrigger>
                                <SelectValue placeholder="Select version" />
                              </SelectTrigger>
                            </FormControl>
                            <SelectContent>
                              <SelectItem value="1">SNMPv1</SelectItem>
                              <SelectItem value="2c">SNMPv2c</SelectItem>
                              <SelectItem value="3">SNMPv3</SelectItem>
                            </SelectContent>
                          </Select>
                          <FormMessage />
                        </FormItem>
                      )}
                    />
                  </div>
                </div>
              </>
            )}

            {/* Meraki API Credentials for Meraki MX */}
            {form.watch("deviceType") === "Meraki MX" && (
              <>
                <div className="pt-2 border-t">
                  <div className="bg-yellow-50 border border-yellow-200 rounded-lg p-3 mb-3">
                    <p className="text-sm text-yellow-800">
                      <strong>Note:</strong> Meraki Dashboard API integration is coming soon. Configuration fields can be saved but polling is not yet active.
                    </p>
                  </div>
                  <h3 className="text-sm font-medium mb-3">Meraki Dashboard API</h3>
                  <div className="space-y-3">
                    <FormField
                      control={form.control}
                      name="merakiNetworkId"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel>Network ID</FormLabel>
                          <FormControl>
                            <Input placeholder="L_123456789012345678" {...field} />
                          </FormControl>
                          <FormMessage />
                        </FormItem>
                      )}
                    />
                    <FormField
                      control={form.control}
                      name="merakiDeviceSerial"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel>Device Serial Number</FormLabel>
                          <FormControl>
                            <Input placeholder="XXXX-XXXX-XXXX" {...field} />
                          </FormControl>
                          <FormMessage />
                        </FormItem>
                      )}
                    />
                  </div>
                </div>
              </>
            )}

            <DialogFooter>
              <Button type="submit" disabled={createCircuitMutation.isPending}>
                {createCircuitMutation.isPending ? "Adding..." : "Add Circuit"}
              </Button>
            </DialogFooter>
          </form>
        </Form>
      </DialogContent>
    </Dialog>
  );
}
