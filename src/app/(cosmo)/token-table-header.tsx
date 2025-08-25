import { TableHead, TableHeader, TableRow } from "@/components/ui/table";

export default function TokenTableHeader() {
  return (
    <TableHeader>
      <TableRow>
        <TableHead>Name</TableHead>
        <TableHead>Description</TableHead>
        <TableHead>Symbol</TableHead>
        <TableHead>Mint Address</TableHead>
      </TableRow>
    </TableHeader>
  );
}
