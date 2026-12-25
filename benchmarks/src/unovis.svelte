<script>
  // One by one, because all at once bring a library for maps along.
  import VisAxis from '@unovis/svelte/components/axis';
  import VisCrosshair from '@unovis/svelte/components/crosshair';
  import VisLine from '@unovis/svelte/components/line';
  import VisTooltip from '@unovis/svelte/components/tooltip';
  import VisXYContainer from '@unovis/svelte/containers/xy-container';

  let { model } = $props();

  const x = (entry) => entry.x;
  const y = (entry) => entry.y;
</script>

<VisXYContainer data={model.data} width={800} height={400} duration={0}>
  <VisLine {x} {y} curveType="linear" />
  <VisAxis type="x" gridLine />
  <VisAxis type="y" gridLine />
  <VisCrosshair template={(entry) => String(entry.y)} />
  <VisTooltip />
</VisXYContainer>
