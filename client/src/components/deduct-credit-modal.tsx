import { useState } from "react";
import { useMutation, useQuery } from "@tanstack/react-query";
import { queryClient } from "@/lib/queryClient";
import { apiRequest } from "@/lib/queryClient";
import { useToast } from "@/hooks/use-toast";
import { useIsMobile } from "@/hooks/use-mobile";

import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
} from "@/components/ui/dialog";
import {
  MobileDialog,
  MobileDialogContent,
  MobileDialogHeader,
  MobileDialogTitle,
} from "@/components/ui/mobile-dialog";
import { Button } from "@/components/ui/button";
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from "@/components/ui/form";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Button as SelectButton } from "@/components/ui/button";
import { ChevronDown, Check, AlertTriangle } from "lucide-react";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { z } from "zod";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";

interface DeductCreditModalProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
}

const deductCreditSchema = z.object({
  resellerId: z.string().min(1, "Please select a reseller"),
  amount: z.string().min(1, "Amount is required"),
  reason: z.string().max(500).optional(),
});

type DeductCreditValues = z.infer<typeof deductCreditSchema>;

interface MobileResellerSelectProps {
  resellers: any[];
  onSelect: (value: string) => void;
  selectedValue: string;
}

function MobileResellerSelect({ resellers, onSelect, selectedValue }: MobileResellerSelectProps) {
  const [isOpen, setIsOpen] = useState(false);
  
  const selectedReseller = resellers.find(r => r.id.toString() === selectedValue);
  
  return (
    <>
      <FormControl>
        <SelectButton
          type="button"
          variant="outline"
          className="w-full justify-between"
          onClick={() => setIsOpen(true)}
          data-testid="button-select-reseller-deduct"
        >
          {selectedReseller 
            ? `${selectedReseller.username} - Balance: ${selectedReseller.credits} credits`
            : "Select a reseller"
          }
          <ChevronDown className="h-4 w-4" />
        </SelectButton>
      </FormControl>
      
      <MobileDialog open={isOpen} onOpenChange={setIsOpen}>
        <MobileDialogContent className="left-4 right-4 bottom-0 top-auto max-w-none rounded-t-2xl max-h-[70vh] data-[state=open]:slide-in-from-bottom">
          <MobileDialogHeader>
            <MobileDialogTitle>Select Reseller</MobileDialogTitle>
          </MobileDialogHeader>
          <div className="p-4 overflow-y-auto">
            <div className="space-y-2">
              {resellers.map((reseller: any) => (
                <button
                  key={reseller.id}
                  type="button"
                  className={`w-full p-3 text-left rounded-md border transition-colors flex items-center justify-between ${
                    selectedValue === reseller.id.toString()
                      ? 'border-purple-500 bg-purple-500/10 text-purple-300'
                      : 'border-border bg-background hover:bg-muted'
                  }`}
                  onClick={() => {
                    onSelect(reseller.id.toString());
                    setIsOpen(false);
                  }}
                  data-testid={`button-reseller-deduct-${reseller.id}`}
                >
                  <div>
                    <div className="font-medium">{reseller.username}</div>
                    <div className="text-sm text-muted-foreground">
                      Balance: {reseller.credits} credits
                    </div>
                  </div>
                  {selectedValue === reseller.id.toString() && (
                    <Check className="h-4 w-4 text-purple-400" />
                  )}
                </button>
              ))}
              {resellers.length === 0 && (
                <div className="py-8 text-center text-muted-foreground">
                  No resellers available
                </div>
              )}
            </div>
          </div>
        </MobileDialogContent>
      </MobileDialog>
    </>
  );
}

export default function DeductCreditModal({
  open,
  onOpenChange,
}: DeductCreditModalProps) {
  const { toast } = useToast();
  const isMobile = useIsMobile();

  const { data: resellers = [] } = useQuery<any[]>({
    queryKey: ['/api/admin/resellers'],
    enabled: open,
  });

  const form = useForm<DeductCreditValues>({
    resolver: zodResolver(deductCreditSchema),
    defaultValues: {
      resellerId: "",
      amount: "",
      reason: "",
    },
  });

  const selectedResellerId = form.watch("resellerId");
  const selectedReseller = resellers.find(r => r.id.toString() === selectedResellerId);
  const enteredAmount = parseInt(form.watch("amount") || "0");
  const wouldExceedBalance = selectedReseller && enteredAmount > selectedReseller.credits;

  const deductCreditMutation = useMutation({
    mutationFn: async (values: DeductCreditValues) => {
      const response = await apiRequest("POST", "/api/admin/resellers/deduct-credits", {
        resellerId: parseInt(values.resellerId),
        amount: parseInt(values.amount),
        reason: values.reason || undefined,
      });
      return response.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['/api/admin/resellers'] });
      queryClient.invalidateQueries({ queryKey: ['/api/admin/stats'] });
      form.reset();
      onOpenChange(false);
      toast({
        title: "Credits Deducted",
        description: "Credits have been deducted from the reseller account successfully.",
      });
    },
    onError: (error: any) => {
      toast({
        title: "Error",
        description: error.message || "Failed to deduct credits",
        variant: "destructive",
      });
    },
  });

  function onSubmit(values: DeductCreditValues) {
    const amount = parseInt(values.amount);
    if (amount <= 0) {
      form.setError("amount", { message: "Amount must be greater than 0" });
      return;
    }
    deductCreditMutation.mutate(values);
  }

  const renderForm = () => (
    <Form {...form}>
      <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
        <FormField
          control={form.control}
          name="resellerId"
          render={({ field }) => (
            <FormItem>
              <FormLabel>Select Reseller</FormLabel>
              {isMobile ? (
                <MobileResellerSelect 
                  resellers={resellers}
                  onSelect={field.onChange}
                  selectedValue={field.value}
                />
              ) : (
                <Select
                  onValueChange={field.onChange}
                  defaultValue={field.value}
                >
                  <FormControl>
                    <SelectTrigger data-testid="select-reseller-deduct">
                      <SelectValue placeholder="Select a reseller" />
                    </SelectTrigger>
                  </FormControl>
                  <SelectContent>
                    {resellers.map((reseller: any) => (
                      <SelectItem key={reseller.id} value={reseller.id.toString()} data-testid={`option-reseller-deduct-${reseller.id}`}>
                        {reseller.username} - Balance: {reseller.credits} credits
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              )}
              <FormMessage />
            </FormItem>
          )}
        />

        {selectedReseller && (
          <div className="rounded-md border border-border bg-muted/30 p-3">
            <div className="flex items-center justify-between gap-2 flex-wrap">
              <span className="text-sm text-muted-foreground">Current Balance</span>
              <span className="text-sm font-medium text-green-500" data-testid="text-current-balance">{selectedReseller.credits} credits</span>
            </div>
            {enteredAmount > 0 && (
              <div className="flex items-center justify-between gap-2 flex-wrap mt-2 pt-2 border-t border-border">
                <span className="text-sm text-muted-foreground">After Deduction</span>
                <span className={`text-sm font-medium ${wouldExceedBalance ? 'text-red-500' : 'text-amber-500'}`} data-testid="text-after-balance">
                  {wouldExceedBalance ? 'Insufficient' : `${selectedReseller.credits - enteredAmount} credits`}
                </span>
              </div>
            )}
          </div>
        )}

        <FormField
          control={form.control}
          name="amount"
          render={({ field }) => (
            <FormItem>
              <FormLabel>Deduction Amount</FormLabel>
              <FormControl>
                <Input
                  type="number"
                  min="1"
                  max={selectedReseller?.credits || undefined}
                  placeholder="Enter amount to deduct"
                  data-testid="input-deduct-amount"
                  {...field}
                />
              </FormControl>
              <FormMessage />
            </FormItem>
          )}
        />

        <FormField
          control={form.control}
          name="reason"
          render={({ field }) => (
            <FormItem>
              <FormLabel>Reason <span className="text-muted-foreground text-xs">(optional)</span></FormLabel>
              <FormControl>
                <Textarea
                  placeholder="Enter reason for deduction..."
                  className="resize-none"
                  rows={2}
                  data-testid="input-deduct-reason"
                  {...field}
                />
              </FormControl>
              <FormMessage />
            </FormItem>
          )}
        />

        {wouldExceedBalance && (
          <div className="flex items-start gap-2 rounded-md border border-red-500/20 bg-red-900/10 p-3">
            <AlertTriangle className="h-4 w-4 text-red-500 flex-shrink-0 mt-0.5" />
            <p className="text-sm text-red-400">
              Deduction amount exceeds the reseller's available balance of {selectedReseller?.credits} credits.
            </p>
          </div>
        )}

        <Button
          type="submit"
          variant="destructive"
          className="w-full"
          disabled={deductCreditMutation.isPending || !!wouldExceedBalance}
          data-testid="button-confirm-deduct"
        >
          {deductCreditMutation.isPending ? "Deducting..." : "Deduct Credits"}
        </Button>
      </form>
    </Form>
  );

  if (isMobile) {
    return (
      <MobileDialog open={open} onOpenChange={onOpenChange}>
        <MobileDialogContent className="left-4 right-4 bottom-4 top-auto max-w-none rounded-t-2xl data-[state=open]:slide-in-from-bottom">
          <MobileDialogHeader>
            <MobileDialogTitle>Deduct Credits from Reseller</MobileDialogTitle>
          </MobileDialogHeader>
          <div className="p-4">
            {renderForm()}
          </div>
        </MobileDialogContent>
      </MobileDialog>
    );
  }

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <DialogTitle>Deduct Credits from Reseller</DialogTitle>
          <DialogDescription>Remove credits from a reseller's account balance.</DialogDescription>
        </DialogHeader>
        {renderForm()}
      </DialogContent>
    </Dialog>
  );
}
