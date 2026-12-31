interface RoleCheckboxesProps {
  isStart: boolean
  isAccept: boolean
  onChangeStart: (isStart: boolean) => void
  onChangeAccept: (isAccept: boolean) => void
}

export function RoleCheckboxes(props: RoleCheckboxesProps) {
  const roles = [
    { label: 'Start state', isChecked: props.isStart, onChange: props.onChangeStart },
    { label: 'Accept state', isChecked: props.isAccept, onChange: props.onChangeAccept },
  ]
  return (
    <div className="mt-2.5 flex gap-5">
      {roles.map(({ label, isChecked, onChange }) => (
        <label
          key={label}
          className="inline-flex min-h-7 cursor-pointer items-center gap-[0.45rem]"
        >
          <input
            type="checkbox"
            className="size-4"
            checked={isChecked}
            onChange={(event) => onChange(event.target.checked)}
          />
          {label}
        </label>
      ))}
    </div>
  )
}
