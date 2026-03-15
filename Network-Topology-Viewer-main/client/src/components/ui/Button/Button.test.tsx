import { describe, it, expect, vi } from "vitest";
import { render, screen, fireEvent } from "@testing-library/react";
import ButtonComponent from "./Button";

describe("ButtonComponent", () => {
    it("renders button with given title", () => {
        render(
            <ButtonComponent
                title="Add Device"
                onClick={vi.fn()}
            />
        );
        expect(screen.getByRole("button", { name: "Add Device" })).toBeInTheDocument();
    });

    it("calls onClick when button is clicked", () => {
        const onClick = vi.fn();
        render(
            <ButtonComponent title="Add Device" onClick={onClick} />
        );
        fireEvent.click(screen.getByRole("button", { name: "Add Device" }));
        expect(onClick).toHaveBeenCalledTimes(1);
    });

    it("renders correct title text", () => {
        render(
            <ButtonComponent title="Create" onClick={vi.fn()} />
        );
        expect(screen.getByText("Create")).toBeInTheDocument();
    });
});