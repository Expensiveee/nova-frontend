import { Button } from "@/components/ui/button";
import { TableCell, TableRow } from "@/components/ui/table";
import {
  Tooltip,
  TooltipContent,
  TooltipProvider,
  TooltipTrigger,
} from "@/components/ui/tooltip";
import { TokenData } from "@/types";

import { Eye } from "lucide-react";
import Image from "next/image";
import Link from "next/link";

export default function TokenTableRow({ token }: { token: TokenData }) {
  //  <TableHead>Name</TableHead>
  //       <TableHead>Description</TableHead>
  //       <TableHead>Symbol</TableHead>
  //       <TableHead>Created On</TableHead>
  //       <TableHead>Mint Address</TableHead>
  //       <TableHead>Actions</TableHead>

  return (
    <TableRow>
      <TableCell className="font-medium">
        <div className="flex items-center gap-2">
          <Image
            src={token.metadata.image}
            alt={token.name}
            width={32}
            height={32}
            className="inline-block mr-2 aspect-square rounded-md border border-white"
          />
          {token.name}
        </div>
      </TableCell>
      <TableCell className="max-w-prose truncate">
        {token.metadata.description === "" ? (
          <span className="text-muted-foreground">No description</span>
        ) : (
          token.metadata.description
        )}
      </TableCell>
      <TableCell>{token.symbol}</TableCell>
      <TableCell>{token.mint}</TableCell>
    </TableRow>
  );
}
