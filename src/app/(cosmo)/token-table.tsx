import { Table, TableBody } from "@/components/ui/table";
import { TokenData } from "@/types";
import TokenTableHeader from "./token-table-header";
import TokenTableRow from "./token-table-row";

interface TokenTableProps {
  tokens: TokenData[];
}

export default function TokenTable({ tokens }: TokenTableProps) {
  if (tokens.length === 0) {
    return (
      <div className="text-center py-12">
        <div className="text-6xl mb-4">🚀</div>
        <h3 className="text-xl font-medium mb-2">No Tokens Yet</h3>
        <p className="text-gray-500 text-lg">Waiting for new tokens...</p>
      </div>
    );
  }

  return (
    <Table>
      <TokenTableHeader />
      <TableBody>
        {tokens.map((token, index) => (
          <TokenTableRow key={index} token={token} />
        ))}
      </TableBody>
    </Table>
  );
}
