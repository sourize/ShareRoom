import './GlassCard.css'

function GlassCard({
    children,
    className = '',
    hover = true,
    padding = 'md',
    ...props
}) {
    const classNames = [
        'glass-card-component',
        hover && 'glass-card-hover',
        `glass-card-padding-${padding}`,
        className
    ].filter(Boolean).join(' ')

    return (
        <div className={classNames} {...props}>
            {children}
        </div>
    )
}

export default GlassCard
