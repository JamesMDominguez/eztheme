// CSS Modules: the app's Next build and Jest resolve these; the package's own
// tsc build needs to know their shape.
declare module '*.module.css' {
    const classes: { readonly [name: string]: string };
    export default classes;
}
