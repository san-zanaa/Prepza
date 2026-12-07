import type { Metadata } from "next"
import { TodoListTool } from "@/components/tools/productivity/TodoListTool"
export const metadata: Metadata = { title: "To-Do List" }
export default function Page(){ return <TodoListTool /> }
