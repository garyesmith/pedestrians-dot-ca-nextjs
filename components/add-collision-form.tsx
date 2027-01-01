"use client";

import { useRouter } from "next/navigation";
import { useState, useEffect, useRef, useActionState } from "react";
import { submitAddCollisionForm, FormState } from "@/lib/form-handlers/add-collision-form-handler";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";

const initialState: FormState = {
    success: false,
    message: '',
}

export default function AddCollisionForm() {

    const router = useRouter();

    const [formIsOpen, setFormIsOpen] = useState(false);
    const addUrlInputRef = useRef<HTMLInputElement>(null);
    const [state, formAction, isPending] = useActionState(submitAddCollisionForm, initialState)

    useEffect(() => {
        if (formIsOpen) {
            addUrlInputRef.current?.focus();
            addUrlInputRef.current?.select();
        }
    }, [addUrlInputRef]);

    // when forms state changes, check if it's a success and if so, refresh view
    useEffect(() => {
        if (!state.success) return;
        setFormIsOpen(false);
        router.push("/moderation?status=draft");
    }, [state, router]);

    return (
        <>
            {! formIsOpen && <Button 
                className="absolute top-2 right-4 uppercase font-heading bg-sky-500 hover:bg-sky-700 text-white hover:underline p-0 rounded-sm px-5 md:px-3 py-3 md:py-1 w-auto whitespace-nowrap"
                onClick={() => setFormIsOpen(!formIsOpen)}
            >
                Add Collision or News +
            </Button>}
            {formIsOpen && (
            <div className="w-full bg-slate-200 m-0 -mt-2 p-0 pt-2 pb-2">
                <form
                id="add-collision-form"
                action={formAction}
                className="flex items-center bg-slate-200 rounded-lg my-0 mx-4 p-5 min-h-[6vw]"
                >
                <Label
                    htmlFor="add-url"
                    className="font-bold text-base whitespace-nowrap"
                >
                    Add Collision or News from URL:&nbsp;
                </Label>

                <Input
                    type="text"
                    name="add-url"
                    id="add-url"
                    ref={addUrlInputRef}
                    pattern="https://.*"
                    required
                    placeholder="https://example.com"
                    onFocus={(e) => e.currentTarget.select()}
                    className="flex-1 max-w-[1024px] text-base font-normal m-1 bg-gray-100 text-sm text-black py-1 px-2 rounded"
                />

                <Button
                    type="button"
                    name="add-collision-cancel"
                    className="bg-slate-400 hover:bg-slate-600 font-heading min-w-[100px] text-sm text-white font-normal py-1 px-2 rounded mx-1"
                    onClick={() => setFormIsOpen(false)}
                >
                    Cancel
                </Button>

                <Button
                    type="submit"
                    name="add-collision-submit"
                    className="bg-green-500 hover:bg-green-700 font-heading min-w-[100px] text-sm text-white font-normal py-1 px-2 rounded mx-1"
                >
                    Add
                </Button>
                </form>
            </div>
            )}
        </>
    )
}

