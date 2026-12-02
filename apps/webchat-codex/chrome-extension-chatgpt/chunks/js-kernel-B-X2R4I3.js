(function(){const e=document.createElement("link").relList;if(e&&e.supports&&e.supports("modulepreload"))return;for(const a of document.querySelectorAll('link[rel="modulepreload"]'))i(a);new MutationObserver(a=>{for(const r of a)if(r.type==="childList")for(const s of r.addedNodes)s.tagName==="LINK"&&s.rel==="modulepreload"&&i(s)}).observe(document,{childList:!0,subtree:!0});function t(a){const r={};return a.integrity&&(r.integrity=a.integrity),a.referrerPolicy&&(r.referrerPolicy=a.referrerPolicy),a.crossOrigin==="use-credentials"?r.credentials="include":a.crossOrigin==="anonymous"?r.credentials="omit":r.credentials="same-origin",r}function i(a){if(a.ep)return;a.ep=!0;const r=t(a);fetch(a.href,r)}})();function d(n){return typeof n!="object"||n==null||!("id"in n)||typeof n.id!="string"||!("type"in n)?!1:n.type==="js-kernel:cancel"||n.type==="js-kernel:reset"?!0:n.type==="js-kernel:execute"&&"script"in n&&typeof n.script=="string"}function l(n){return typeof n=="object"&&n!=null&&"id"in n&&typeof n.id=="string"&&"ok"in n&&typeof n.ok=="boolean"}function u(n){return n instanceof Error?{message:n.message,name:n.name,stack:n.stack}:{message:typeof n=="string"?n:"JavaScript execution failed",name:"Error"}}var c=`(function() {
	var Yt = Object.defineProperty, u = (e, t) => {
		let a = {};
		for (var r in e) Yt(a, r, {
			get: e[r],
			enumerable: !0
		});
		return t || Yt(a, Symbol.toStringTag, { value: "Module" }), a;
	};
	const jd = (e) => {
		if (e === null) return null;
		if (typeof e == "string" || typeof e == "boolean") return e;
		if (typeof e == "number") return Number.isFinite(e) ? e : void 0;
		if (e instanceof String || e instanceof Boolean) return e.valueOf();
		if (e instanceof Number) {
			const t = e.valueOf();
			return Number.isFinite(t) ? t : void 0;
		}
	}, Ld = (e) => typeof e == "number" && Number.isInteger(e) && e > 0, Xt = (e, t) => {
		if (!Ld(t)) return e;
		const a = t;
		if (e.length <= a) return e;
		const r = e.length - a;
		return \`\${e.slice(0, a)}[truncated \${r} chars]\`;
	}, qd = (e, t) => {
		switch (e.type) {
			case "function": return e;
			case "error":
			case "object": return {
				...e,
				value: Xt(e.value, t)
			};
			case "value": return typeof e.value != "string" ? e : {
				...e,
				value: Xt(e.value, t)
			};
		}
	}, Zd = async (e, t, a) => {
		const { displayImage: r, displayValue: s } = e;
		let o = null;
		try {
			if (t instanceof Uint8Array) {
				await r(t);
				return;
			} else if (t === void 0) o = {
				type: "value",
				value: void 0
			};
			else if (typeof t == "function") o = {
				type: "function",
				value: void 0
			};
			else {
				const c = jd(t);
				c !== void 0 && (o = {
					type: "value",
					value: c
				});
			}
			if (o === null) {
				let c = JSON.stringify(t);
				c === void 0 && (c = String(t)), o = {
					type: "object",
					value: c
				};
			}
		} catch (c) {
			o = {
				type: "error",
				value: String(c)
			};
		}
		o && await s(qd(o, a));
	};
	function Ud({ displayBridge: e, displayTruncateMaxChars: t }) {
		return (a) => Zd(e, a, t);
	}
	var h = class {
		constructor(e, t, a) {
			this.type = e, this.schema = t, this.payload = a;
		}
		parse() {
			return this.schema.parse(this.payload);
		}
		toJSON() {
			return {
				type: this.type,
				...this.payload
			};
		}
	}, R;
	(function(e) {
		e.assertEqual = (s) => {};
		function t(s) {}
		e.assertIs = t;
		function a(s) {
			throw new Error();
		}
		e.assertNever = a, e.arrayToEnum = (s) => {
			const o = {};
			for (const c of s) o[c] = c;
			return o;
		}, e.getValidEnumValues = (s) => {
			const o = e.objectKeys(s).filter((l) => typeof s[s[l]] != "number"), c = {};
			for (const l of o) c[l] = s[l];
			return e.objectValues(c);
		}, e.objectValues = (s) => e.objectKeys(s).map(function(o) {
			return s[o];
		}), e.objectKeys = typeof Object.keys == "function" ? (s) => Object.keys(s) : (s) => {
			const o = [];
			for (const c in s) Object.prototype.hasOwnProperty.call(s, c) && o.push(c);
			return o;
		}, e.find = (s, o) => {
			for (const c of s) if (o(c)) return c;
		}, e.isInteger = typeof Number.isInteger == "function" ? (s) => Number.isInteger(s) : (s) => typeof s == "number" && Number.isFinite(s) && Math.floor(s) === s;
		function r(s, o = " | ") {
			return s.map((c) => typeof c == "string" ? \`'\${c}'\` : c).join(o);
		}
		e.joinValues = r, e.jsonStringifyReplacer = (s, o) => typeof o == "bigint" ? o.toString() : o;
	})(R || (R = {}));
	var Qt;
	(function(e) {
		e.mergeShapes = (t, a) => ({
			...t,
			...a
		});
	})(Qt || (Qt = {}));
	const y = R.arrayToEnum([
		"string",
		"nan",
		"number",
		"integer",
		"float",
		"boolean",
		"date",
		"bigint",
		"symbol",
		"function",
		"undefined",
		"null",
		"array",
		"object",
		"unknown",
		"promise",
		"void",
		"never",
		"map",
		"set"
	]), J = (e) => {
		switch (typeof e) {
			case "undefined": return y.undefined;
			case "string": return y.string;
			case "number": return Number.isNaN(e) ? y.nan : y.number;
			case "boolean": return y.boolean;
			case "function": return y.function;
			case "bigint": return y.bigint;
			case "symbol": return y.symbol;
			case "object": return Array.isArray(e) ? y.array : e === null ? y.null : e.then && typeof e.then == "function" && e.catch && typeof e.catch == "function" ? y.promise : typeof Map < "u" && e instanceof Map ? y.map : typeof Set < "u" && e instanceof Set ? y.set : typeof Date < "u" && e instanceof Date ? y.date : y.object;
			default: return y.unknown;
		}
	}, m = R.arrayToEnum([
		"invalid_type",
		"invalid_literal",
		"custom",
		"invalid_union",
		"invalid_union_discriminator",
		"invalid_enum_value",
		"unrecognized_keys",
		"invalid_arguments",
		"invalid_return_type",
		"invalid_date",
		"invalid_string",
		"too_small",
		"too_big",
		"invalid_intersection_types",
		"not_multiple_of",
		"not_finite"
	]);
	var Z = class Ed extends Error {
		get errors() {
			return this.issues;
		}
		constructor(t) {
			super(), this.issues = [], this.addIssue = (r) => {
				this.issues = [...this.issues, r];
			}, this.addIssues = (r = []) => {
				this.issues = [...this.issues, ...r];
			};
			const a = new.target.prototype;
			Object.setPrototypeOf ? Object.setPrototypeOf(this, a) : this.__proto__ = a, this.name = "ZodError", this.issues = t;
		}
		format(t) {
			const a = t || function(o) {
				return o.message;
			}, r = { _errors: [] }, s = (o) => {
				for (const c of o.issues) if (c.code === "invalid_union") c.unionErrors.map(s);
				else if (c.code === "invalid_return_type") s(c.returnTypeError);
				else if (c.code === "invalid_arguments") s(c.argumentsError);
				else if (c.path.length === 0) r._errors.push(a(c));
				else {
					let l = r, p = 0;
					for (; p < c.path.length;) {
						const f = c.path[p];
						p !== c.path.length - 1 ? l[f] = l[f] || { _errors: [] } : (l[f] = l[f] || { _errors: [] }, l[f]._errors.push(a(c))), l = l[f], p++;
					}
				}
			};
			return s(this), r;
		}
		static assert(t) {
			if (!(t instanceof Ed)) throw new Error(\`Not a ZodError: \${t}\`);
		}
		toString() {
			return this.message;
		}
		get message() {
			return JSON.stringify(this.issues, R.jsonStringifyReplacer, 2);
		}
		get isEmpty() {
			return this.issues.length === 0;
		}
		flatten(t = (a) => a.message) {
			const a = {}, r = [];
			for (const s of this.issues) if (s.path.length > 0) {
				const o = s.path[0];
				a[o] = a[o] || [], a[o].push(t(s));
			} else r.push(t(s));
			return {
				formErrors: r,
				fieldErrors: a
			};
		}
		get formErrors() {
			return this.flatten();
		}
	};
	Z.create = (e) => new Z(e);
	const de = (e, t) => {
		let a;
		switch (e.code) {
			case m.invalid_type:
				e.received === y.undefined ? a = "Required" : a = \`Expected \${e.expected}, received \${e.received}\`;
				break;
			case m.invalid_literal:
				a = \`Invalid literal value, expected \${JSON.stringify(e.expected, R.jsonStringifyReplacer)}\`;
				break;
			case m.unrecognized_keys:
				a = \`Unrecognized key(s) in object: \${R.joinValues(e.keys, ", ")}\`;
				break;
			case m.invalid_union:
				a = "Invalid input";
				break;
			case m.invalid_union_discriminator:
				a = \`Invalid discriminator value. Expected \${R.joinValues(e.options)}\`;
				break;
			case m.invalid_enum_value:
				a = \`Invalid enum value. Expected \${R.joinValues(e.options)}, received '\${e.received}'\`;
				break;
			case m.invalid_arguments:
				a = "Invalid function arguments";
				break;
			case m.invalid_return_type:
				a = "Invalid function return type";
				break;
			case m.invalid_date:
				a = "Invalid date";
				break;
			case m.invalid_string:
				typeof e.validation == "object" ? "includes" in e.validation ? (a = \`Invalid input: must include "\${e.validation.includes}"\`, typeof e.validation.position == "number" && (a = \`\${a} at one or more positions greater than or equal to \${e.validation.position}\`)) : "startsWith" in e.validation ? a = \`Invalid input: must start with "\${e.validation.startsWith}"\` : "endsWith" in e.validation ? a = \`Invalid input: must end with "\${e.validation.endsWith}"\` : R.assertNever(e.validation) : e.validation !== "regex" ? a = \`Invalid \${e.validation}\` : a = "Invalid";
				break;
			case m.too_small:
				e.type === "array" ? a = \`Array must contain \${e.exact ? "exactly" : e.inclusive ? "at least" : "more than"} \${e.minimum} element(s)\` : e.type === "string" ? a = \`String must contain \${e.exact ? "exactly" : e.inclusive ? "at least" : "over"} \${e.minimum} character(s)\` : e.type === "number" ? a = \`Number must be \${e.exact ? "exactly equal to " : e.inclusive ? "greater than or equal to " : "greater than "}\${e.minimum}\` : e.type === "bigint" ? a = \`Number must be \${e.exact ? "exactly equal to " : e.inclusive ? "greater than or equal to " : "greater than "}\${e.minimum}\` : e.type === "date" ? a = \`Date must be \${e.exact ? "exactly equal to " : e.inclusive ? "greater than or equal to " : "greater than "}\${new Date(Number(e.minimum))}\` : a = "Invalid input";
				break;
			case m.too_big:
				e.type === "array" ? a = \`Array must contain \${e.exact ? "exactly" : e.inclusive ? "at most" : "less than"} \${e.maximum} element(s)\` : e.type === "string" ? a = \`String must contain \${e.exact ? "exactly" : e.inclusive ? "at most" : "under"} \${e.maximum} character(s)\` : e.type === "number" ? a = \`Number must be \${e.exact ? "exactly" : e.inclusive ? "less than or equal to" : "less than"} \${e.maximum}\` : e.type === "bigint" ? a = \`BigInt must be \${e.exact ? "exactly" : e.inclusive ? "less than or equal to" : "less than"} \${e.maximum}\` : e.type === "date" ? a = \`Date must be \${e.exact ? "exactly" : e.inclusive ? "smaller than or equal to" : "smaller than"} \${new Date(Number(e.maximum))}\` : a = "Invalid input";
				break;
			case m.custom:
				a = "Invalid input";
				break;
			case m.invalid_intersection_types:
				a = "Intersection results could not be merged";
				break;
			case m.not_multiple_of:
				a = \`Number must be a multiple of \${e.multipleOf}\`;
				break;
			case m.not_finite:
				a = "Number must be finite";
				break;
			default: a = t.defaultError, R.assertNever(e);
		}
		return { message: a };
	};
	let Fd = de;
	function Ke() {
		return Fd;
	}
	const Ye = (e) => {
		const { data: t, path: a, errorMaps: r, issueData: s } = e, o = [...a, ...s.path || []], c = {
			...s,
			path: o
		};
		if (s.message !== void 0) return {
			...s,
			path: o,
			message: s.message
		};
		let l = "";
		const p = r.filter((f) => !!f).slice().reverse();
		for (const f of p) l = f(c, {
			data: t,
			defaultError: l
		}).message;
		return {
			...s,
			path: o,
			message: l
		};
	};
	function _(e, t) {
		const a = Ke(), r = Ye({
			issueData: t,
			data: e.data,
			path: e.path,
			errorMaps: [
				e.common.contextualErrorMap,
				e.schemaErrorMap,
				a,
				a === de ? void 0 : de
			].filter((s) => !!s)
		});
		e.common.issues.push(r);
	}
	var M = class Ad {
		constructor() {
			this.value = "valid";
		}
		dirty() {
			this.value === "valid" && (this.value = "dirty");
		}
		abort() {
			this.value !== "aborted" && (this.value = "aborted");
		}
		static mergeArray(t, a) {
			const r = [];
			for (const s of a) {
				if (s.status === "aborted") return S;
				s.status === "dirty" && t.dirty(), r.push(s.value);
			}
			return {
				status: t.value,
				value: r
			};
		}
		static async mergeObjectAsync(t, a) {
			const r = [];
			for (const s of a) {
				const o = await s.key, c = await s.value;
				r.push({
					key: o,
					value: c
				});
			}
			return Ad.mergeObjectSync(t, r);
		}
		static mergeObjectSync(t, a) {
			const r = {};
			for (const s of a) {
				const { key: o, value: c } = s;
				if (o.status === "aborted" || c.status === "aborted") return S;
				o.status === "dirty" && t.dirty(), c.status === "dirty" && t.dirty(), o.value !== "__proto__" && (typeof c.value < "u" || s.alwaysSet) && (r[o.value] = c.value);
			}
			return {
				status: t.value,
				value: r
			};
		}
	};
	const S = Object.freeze({ status: "aborted" }), le = (e) => ({
		status: "dirty",
		value: e
	}), O = (e) => ({
		status: "valid",
		value: e
	}), ea = (e) => e.status === "aborted", ta = (e) => e.status === "dirty", re = (e) => e.status === "valid", ge = (e) => typeof Promise < "u" && e instanceof Promise;
	var w;
	(function(e) {
		e.errToObj = (t) => typeof t == "string" ? { message: t } : t || {}, e.toString = (t) => typeof t == "string" ? t : t?.message;
	})(w || (w = {}));
	var U = class {
		constructor(e, t, a, r) {
			this._cachedPath = [], this.parent = e, this.data = t, this._path = a, this._key = r;
		}
		get path() {
			return this._cachedPath.length || (Array.isArray(this._key) ? this._cachedPath.push(...this._path, ...this._key) : this._cachedPath.push(...this._path, this._key)), this._cachedPath;
		}
	};
	const aa = (e, t) => {
		if (re(t)) return {
			success: !0,
			data: t.value
		};
		if (!e.common.issues.length) throw new Error("Validation failed but no issues detected.");
		return {
			success: !1,
			get error() {
				if (this._error) return this._error;
				const a = new Z(e.common.issues);
				return this._error = a, this._error;
			}
		};
	};
	function $(e) {
		if (!e) return {};
		const { errorMap: t, invalid_type_error: a, required_error: r, description: s } = e;
		if (t && (a || r)) throw new Error(\`Can't use "invalid_type_error" or "required_error" in conjunction with custom error map.\`);
		return t ? {
			errorMap: t,
			description: s
		} : {
			errorMap: (c, l) => {
				const { message: p } = e;
				return c.code === "invalid_enum_value" ? { message: p ?? l.defaultError } : typeof l.data > "u" ? { message: p ?? r ?? l.defaultError } : c.code !== "invalid_type" ? { message: l.defaultError } : { message: p ?? a ?? l.defaultError };
			},
			description: s
		};
	}
	var k = class {
		get description() {
			return this._def.description;
		}
		_getType(e) {
			return J(e.data);
		}
		_getOrReturnCtx(e, t) {
			return t || {
				common: e.parent.common,
				data: e.data,
				parsedType: J(e.data),
				schemaErrorMap: this._def.errorMap,
				path: e.path,
				parent: e.parent
			};
		}
		_processInputParams(e) {
			return {
				status: new M(),
				ctx: {
					common: e.parent.common,
					data: e.data,
					parsedType: J(e.data),
					schemaErrorMap: this._def.errorMap,
					path: e.path,
					parent: e.parent
				}
			};
		}
		_parseSync(e) {
			const t = this._parse(e);
			if (ge(t)) throw new Error("Synchronous parse encountered promise.");
			return t;
		}
		_parseAsync(e) {
			const t = this._parse(e);
			return Promise.resolve(t);
		}
		parse(e, t) {
			const a = this.safeParse(e, t);
			if (a.success) return a.data;
			throw a.error;
		}
		safeParse(e, t) {
			const a = {
				common: {
					issues: [],
					async: t?.async ?? !1,
					contextualErrorMap: t?.errorMap
				},
				path: t?.path || [],
				schemaErrorMap: this._def.errorMap,
				parent: null,
				data: e,
				parsedType: J(e)
			};
			return aa(a, this._parseSync({
				data: e,
				path: a.path,
				parent: a
			}));
		}
		"~validate"(e) {
			const t = {
				common: {
					issues: [],
					async: !!this["~standard"].async
				},
				path: [],
				schemaErrorMap: this._def.errorMap,
				parent: null,
				data: e,
				parsedType: J(e)
			};
			if (!this["~standard"].async) try {
				const a = this._parseSync({
					data: e,
					path: [],
					parent: t
				});
				return re(a) ? { value: a.value } : { issues: t.common.issues };
			} catch (a) {
				a?.message?.toLowerCase()?.includes("encountered") && (this["~standard"].async = !0), t.common = {
					issues: [],
					async: !0
				};
			}
			return this._parseAsync({
				data: e,
				path: [],
				parent: t
			}).then((a) => re(a) ? { value: a.value } : { issues: t.common.issues });
		}
		async parseAsync(e, t) {
			const a = await this.safeParseAsync(e, t);
			if (a.success) return a.data;
			throw a.error;
		}
		async safeParseAsync(e, t) {
			const a = {
				common: {
					issues: [],
					contextualErrorMap: t?.errorMap,
					async: !0
				},
				path: t?.path || [],
				schemaErrorMap: this._def.errorMap,
				parent: null,
				data: e,
				parsedType: J(e)
			}, r = this._parse({
				data: e,
				path: a.path,
				parent: a
			});
			return aa(a, await (ge(r) ? r : Promise.resolve(r)));
		}
		refine(e, t) {
			const a = (r) => typeof t == "string" || typeof t > "u" ? { message: t } : typeof t == "function" ? t(r) : t;
			return this._refinement((r, s) => {
				const o = e(r), c = () => s.addIssue({
					code: m.custom,
					...a(r)
				});
				return typeof Promise < "u" && o instanceof Promise ? o.then((l) => l ? !0 : (c(), !1)) : o ? !0 : (c(), !1);
			});
		}
		refinement(e, t) {
			return this._refinement((a, r) => e(a) ? !0 : (r.addIssue(typeof t == "function" ? t(a, r) : t), !1));
		}
		_refinement(e) {
			return new z({
				schema: this,
				typeName: x.ZodEffects,
				effect: {
					type: "refinement",
					refinement: e
				}
			});
		}
		superRefine(e) {
			return this._refinement(e);
		}
		constructor(e) {
			this.spa = this.safeParseAsync, this._def = e, this.parse = this.parse.bind(this), this.safeParse = this.safeParse.bind(this), this.parseAsync = this.parseAsync.bind(this), this.safeParseAsync = this.safeParseAsync.bind(this), this.spa = this.spa.bind(this), this.refine = this.refine.bind(this), this.refinement = this.refinement.bind(this), this.superRefine = this.superRefine.bind(this), this.optional = this.optional.bind(this), this.nullable = this.nullable.bind(this), this.nullish = this.nullish.bind(this), this.array = this.array.bind(this), this.promise = this.promise.bind(this), this.or = this.or.bind(this), this.and = this.and.bind(this), this.transform = this.transform.bind(this), this.brand = this.brand.bind(this), this.default = this.default.bind(this), this.catch = this.catch.bind(this), this.describe = this.describe.bind(this), this.pipe = this.pipe.bind(this), this.readonly = this.readonly.bind(this), this.isNullable = this.isNullable.bind(this), this.isOptional = this.isOptional.bind(this), this["~standard"] = {
				version: 1,
				vendor: "zod",
				validate: (t) => this["~validate"](t)
			};
		}
		optional() {
			return H.create(this, this._def);
		}
		nullable() {
			return X.create(this, this._def);
		}
		nullish() {
			return this.nullable().optional();
		}
		array() {
			return ie.create(this);
		}
		promise() {
			return ue.create(this, this._def);
		}
		or(e) {
			return Te.create([this, e], this._def);
		}
		and(e) {
			return $e.create(this, e, this._def);
		}
		transform(e) {
			return new z({
				...$(this._def),
				schema: this,
				typeName: x.ZodEffects,
				effect: {
					type: "transform",
					transform: e
				}
			});
		}
		default(e) {
			const t = typeof e == "function" ? e : () => e;
			return new Pe({
				...$(this._def),
				innerType: this,
				defaultValue: t,
				typeName: x.ZodDefault
			});
		}
		brand() {
			return new na({
				typeName: x.ZodBranded,
				type: this,
				...$(this._def)
			});
		}
		catch(e) {
			const t = typeof e == "function" ? e : () => e;
			return new Ee({
				...$(this._def),
				innerType: this,
				catchValue: t,
				typeName: x.ZodCatch
			});
		}
		describe(e) {
			const t = this.constructor;
			return new t({
				...this._def,
				description: e
			});
		}
		pipe(e) {
			return oa.create(this, e);
		}
		readonly() {
			return Ae.create(this);
		}
		isOptional() {
			return this.safeParse(void 0).success;
		}
		isNullable() {
			return this.safeParse(null).success;
		}
	};
	const Vd = /^c[^\\s-]{8,}$/i, Wd = /^[0-9a-z]+$/, zd = /^[0-9A-HJKMNP-TV-Z]{26}$/i, Hd = /^[0-9a-fA-F]{8}\\b-[0-9a-fA-F]{4}\\b-[0-9a-fA-F]{4}\\b-[0-9a-fA-F]{4}\\b-[0-9a-fA-F]{12}$/i, Gd = /^[a-z0-9_-]{21}$/i, Jd = /^[A-Za-z0-9-_]+\\.[A-Za-z0-9-_]+\\.[A-Za-z0-9-_]*$/, Kd = /^[-+]?P(?!$)(?:(?:[-+]?\\d+Y)|(?:[-+]?\\d+[.,]\\d+Y$))?(?:(?:[-+]?\\d+M)|(?:[-+]?\\d+[.,]\\d+M$))?(?:(?:[-+]?\\d+W)|(?:[-+]?\\d+[.,]\\d+W$))?(?:(?:[-+]?\\d+D)|(?:[-+]?\\d+[.,]\\d+D$))?(?:T(?=[\\d+-])(?:(?:[-+]?\\d+H)|(?:[-+]?\\d+[.,]\\d+H$))?(?:(?:[-+]?\\d+M)|(?:[-+]?\\d+[.,]\\d+M$))?(?:[-+]?\\d+(?:[.,]\\d+)?S)?)??$/, Yd = /^(?!\\.)(?!.*\\.\\.)([A-Z0-9_'+\\-\\.]*)[A-Z0-9_+-]@([A-Z0-9][A-Z0-9\\-]*\\.)+[A-Z]{2,}$/i, Xd = "^(\\\\p{Extended_Pictographic}|\\\\p{Emoji_Component})+$";
	let Xe;
	const Qd = /^(?:(?:25[0-5]|2[0-4][0-9]|1[0-9][0-9]|[1-9][0-9]|[0-9])\\.){3}(?:25[0-5]|2[0-4][0-9]|1[0-9][0-9]|[1-9][0-9]|[0-9])$/, el = /^(?:(?:25[0-5]|2[0-4][0-9]|1[0-9][0-9]|[1-9][0-9]|[0-9])\\.){3}(?:25[0-5]|2[0-4][0-9]|1[0-9][0-9]|[1-9][0-9]|[0-9])\\/(3[0-2]|[12]?[0-9])$/, tl = /^(([0-9a-fA-F]{1,4}:){7,7}[0-9a-fA-F]{1,4}|([0-9a-fA-F]{1,4}:){1,7}:|([0-9a-fA-F]{1,4}:){1,6}:[0-9a-fA-F]{1,4}|([0-9a-fA-F]{1,4}:){1,5}(:[0-9a-fA-F]{1,4}){1,2}|([0-9a-fA-F]{1,4}:){1,4}(:[0-9a-fA-F]{1,4}){1,3}|([0-9a-fA-F]{1,4}:){1,3}(:[0-9a-fA-F]{1,4}){1,4}|([0-9a-fA-F]{1,4}:){1,2}(:[0-9a-fA-F]{1,4}){1,5}|[0-9a-fA-F]{1,4}:((:[0-9a-fA-F]{1,4}){1,6})|:((:[0-9a-fA-F]{1,4}){1,7}|:)|fe80:(:[0-9a-fA-F]{0,4}){0,4}%[0-9a-zA-Z]{1,}|::(ffff(:0{1,4}){0,1}:){0,1}((25[0-5]|(2[0-4]|1{0,1}[0-9]){0,1}[0-9])\\.){3,3}(25[0-5]|(2[0-4]|1{0,1}[0-9]){0,1}[0-9])|([0-9a-fA-F]{1,4}:){1,4}:((25[0-5]|(2[0-4]|1{0,1}[0-9]){0,1}[0-9])\\.){3,3}(25[0-5]|(2[0-4]|1{0,1}[0-9]){0,1}[0-9]))$/, al = /^(([0-9a-fA-F]{1,4}:){7,7}[0-9a-fA-F]{1,4}|([0-9a-fA-F]{1,4}:){1,7}:|([0-9a-fA-F]{1,4}:){1,6}:[0-9a-fA-F]{1,4}|([0-9a-fA-F]{1,4}:){1,5}(:[0-9a-fA-F]{1,4}){1,2}|([0-9a-fA-F]{1,4}:){1,4}(:[0-9a-fA-F]{1,4}){1,3}|([0-9a-fA-F]{1,4}:){1,3}(:[0-9a-fA-F]{1,4}){1,4}|([0-9a-fA-F]{1,4}:){1,2}(:[0-9a-fA-F]{1,4}){1,5}|[0-9a-fA-F]{1,4}:((:[0-9a-fA-F]{1,4}){1,6})|:((:[0-9a-fA-F]{1,4}){1,7}|:)|fe80:(:[0-9a-fA-F]{0,4}){0,4}%[0-9a-zA-Z]{1,}|::(ffff(:0{1,4}){0,1}:){0,1}((25[0-5]|(2[0-4]|1{0,1}[0-9]){0,1}[0-9])\\.){3,3}(25[0-5]|(2[0-4]|1{0,1}[0-9]){0,1}[0-9])|([0-9a-fA-F]{1,4}:){1,4}:((25[0-5]|(2[0-4]|1{0,1}[0-9]){0,1}[0-9])\\.){3,3}(25[0-5]|(2[0-4]|1{0,1}[0-9]){0,1}[0-9]))\\/(12[0-8]|1[01][0-9]|[1-9]?[0-9])$/, rl = /^([0-9a-zA-Z+/]{4})*(([0-9a-zA-Z+/]{2}==)|([0-9a-zA-Z+/]{3}=))?$/, sl = /^([0-9a-zA-Z-_]{4})*(([0-9a-zA-Z-_]{2}(==)?)|([0-9a-zA-Z-_]{3}(=)?))?$/, ra = "((\\\\d\\\\d[2468][048]|\\\\d\\\\d[13579][26]|\\\\d\\\\d0[48]|[02468][048]00|[13579][26]00)-02-29|\\\\d{4}-((0[13578]|1[02])-(0[1-9]|[12]\\\\d|3[01])|(0[469]|11)-(0[1-9]|[12]\\\\d|30)|(02)-(0[1-9]|1\\\\d|2[0-8])))", il = new RegExp(\`^\${ra}$\`);
	function sa(e) {
		let t = "[0-5]\\\\d";
		e.precision ? t = \`\${t}\\\\.\\\\d{\${e.precision}}\` : e.precision == null && (t = \`\${t}(\\\\.\\\\d+)?\`);
		const a = e.precision ? "+" : "?";
		return \`([01]\\\\d|2[0-3]):[0-5]\\\\d(:\${t})\${a}\`;
	}
	function nl(e) {
		return new RegExp(\`^\${sa(e)}$\`);
	}
	function ol(e) {
		let t = \`\${ra}T\${sa(e)}\`;
		const a = [];
		return a.push(e.local ? "Z?" : "Z"), e.offset && a.push("([+-]\\\\d{2}:?\\\\d{2})"), t = \`\${t}(\${a.join("|")})\`, new RegExp(\`^\${t}$\`);
	}
	function cl(e, t) {
		return !!((t === "v4" || !t) && Qd.test(e) || (t === "v6" || !t) && tl.test(e));
	}
	function dl(e, t) {
		if (!Jd.test(e)) return !1;
		try {
			const [a] = e.split(".");
			if (!a) return !1;
			const r = a.replace(/-/g, "+").replace(/_/g, "/").padEnd(a.length + (4 - a.length % 4) % 4, "="), s = JSON.parse(atob(r));
			return !(typeof s != "object" || s === null || "typ" in s && s?.typ !== "JWT" || !s.alg || t && s.alg !== t);
		} catch {
			return !1;
		}
	}
	function ll(e, t) {
		return !!((t === "v4" || !t) && el.test(e) || (t === "v6" || !t) && al.test(e));
	}
	var ve = class we extends k {
		_parse(t) {
			if (this._def.coerce && (t.data = String(t.data)), this._getType(t) !== y.string) {
				const s = this._getOrReturnCtx(t);
				return _(s, {
					code: m.invalid_type,
					expected: y.string,
					received: s.parsedType
				}), S;
			}
			const a = new M();
			let r;
			for (const s of this._def.checks) if (s.kind === "min") t.data.length < s.value && (r = this._getOrReturnCtx(t, r), _(r, {
				code: m.too_small,
				minimum: s.value,
				type: "string",
				inclusive: !0,
				exact: !1,
				message: s.message
			}), a.dirty());
			else if (s.kind === "max") t.data.length > s.value && (r = this._getOrReturnCtx(t, r), _(r, {
				code: m.too_big,
				maximum: s.value,
				type: "string",
				inclusive: !0,
				exact: !1,
				message: s.message
			}), a.dirty());
			else if (s.kind === "length") {
				const o = t.data.length > s.value, c = t.data.length < s.value;
				(o || c) && (r = this._getOrReturnCtx(t, r), o ? _(r, {
					code: m.too_big,
					maximum: s.value,
					type: "string",
					inclusive: !0,
					exact: !0,
					message: s.message
				}) : c && _(r, {
					code: m.too_small,
					minimum: s.value,
					type: "string",
					inclusive: !0,
					exact: !0,
					message: s.message
				}), a.dirty());
			} else if (s.kind === "email") Yd.test(t.data) || (r = this._getOrReturnCtx(t, r), _(r, {
				validation: "email",
				code: m.invalid_string,
				message: s.message
			}), a.dirty());
			else if (s.kind === "emoji") Xe || (Xe = new RegExp(Xd, "u")), Xe.test(t.data) || (r = this._getOrReturnCtx(t, r), _(r, {
				validation: "emoji",
				code: m.invalid_string,
				message: s.message
			}), a.dirty());
			else if (s.kind === "uuid") Hd.test(t.data) || (r = this._getOrReturnCtx(t, r), _(r, {
				validation: "uuid",
				code: m.invalid_string,
				message: s.message
			}), a.dirty());
			else if (s.kind === "nanoid") Gd.test(t.data) || (r = this._getOrReturnCtx(t, r), _(r, {
				validation: "nanoid",
				code: m.invalid_string,
				message: s.message
			}), a.dirty());
			else if (s.kind === "cuid") Vd.test(t.data) || (r = this._getOrReturnCtx(t, r), _(r, {
				validation: "cuid",
				code: m.invalid_string,
				message: s.message
			}), a.dirty());
			else if (s.kind === "cuid2") Wd.test(t.data) || (r = this._getOrReturnCtx(t, r), _(r, {
				validation: "cuid2",
				code: m.invalid_string,
				message: s.message
			}), a.dirty());
			else if (s.kind === "ulid") zd.test(t.data) || (r = this._getOrReturnCtx(t, r), _(r, {
				validation: "ulid",
				code: m.invalid_string,
				message: s.message
			}), a.dirty());
			else if (s.kind === "url") try {
				new URL(t.data);
			} catch {
				r = this._getOrReturnCtx(t, r), _(r, {
					validation: "url",
					code: m.invalid_string,
					message: s.message
				}), a.dirty();
			}
			else s.kind === "regex" ? (s.regex.lastIndex = 0, s.regex.test(t.data) || (r = this._getOrReturnCtx(t, r), _(r, {
				validation: "regex",
				code: m.invalid_string,
				message: s.message
			}), a.dirty())) : s.kind === "trim" ? t.data = t.data.trim() : s.kind === "includes" ? t.data.includes(s.value, s.position) || (r = this._getOrReturnCtx(t, r), _(r, {
				code: m.invalid_string,
				validation: {
					includes: s.value,
					position: s.position
				},
				message: s.message
			}), a.dirty()) : s.kind === "toLowerCase" ? t.data = t.data.toLowerCase() : s.kind === "toUpperCase" ? t.data = t.data.toUpperCase() : s.kind === "startsWith" ? t.data.startsWith(s.value) || (r = this._getOrReturnCtx(t, r), _(r, {
				code: m.invalid_string,
				validation: { startsWith: s.value },
				message: s.message
			}), a.dirty()) : s.kind === "endsWith" ? t.data.endsWith(s.value) || (r = this._getOrReturnCtx(t, r), _(r, {
				code: m.invalid_string,
				validation: { endsWith: s.value },
				message: s.message
			}), a.dirty()) : s.kind === "datetime" ? ol(s).test(t.data) || (r = this._getOrReturnCtx(t, r), _(r, {
				code: m.invalid_string,
				validation: "datetime",
				message: s.message
			}), a.dirty()) : s.kind === "date" ? il.test(t.data) || (r = this._getOrReturnCtx(t, r), _(r, {
				code: m.invalid_string,
				validation: "date",
				message: s.message
			}), a.dirty()) : s.kind === "time" ? nl(s).test(t.data) || (r = this._getOrReturnCtx(t, r), _(r, {
				code: m.invalid_string,
				validation: "time",
				message: s.message
			}), a.dirty()) : s.kind === "duration" ? Kd.test(t.data) || (r = this._getOrReturnCtx(t, r), _(r, {
				validation: "duration",
				code: m.invalid_string,
				message: s.message
			}), a.dirty()) : s.kind === "ip" ? cl(t.data, s.version) || (r = this._getOrReturnCtx(t, r), _(r, {
				validation: "ip",
				code: m.invalid_string,
				message: s.message
			}), a.dirty()) : s.kind === "jwt" ? dl(t.data, s.alg) || (r = this._getOrReturnCtx(t, r), _(r, {
				validation: "jwt",
				code: m.invalid_string,
				message: s.message
			}), a.dirty()) : s.kind === "cidr" ? ll(t.data, s.version) || (r = this._getOrReturnCtx(t, r), _(r, {
				validation: "cidr",
				code: m.invalid_string,
				message: s.message
			}), a.dirty()) : s.kind === "base64" ? rl.test(t.data) || (r = this._getOrReturnCtx(t, r), _(r, {
				validation: "base64",
				code: m.invalid_string,
				message: s.message
			}), a.dirty()) : s.kind === "base64url" ? sl.test(t.data) || (r = this._getOrReturnCtx(t, r), _(r, {
				validation: "base64url",
				code: m.invalid_string,
				message: s.message
			}), a.dirty()) : R.assertNever(s);
			return {
				status: a.value,
				value: t.data
			};
		}
		_regex(t, a, r) {
			return this.refinement((s) => t.test(s), {
				validation: a,
				code: m.invalid_string,
				...w.errToObj(r)
			});
		}
		_addCheck(t) {
			return new we({
				...this._def,
				checks: [...this._def.checks, t]
			});
		}
		email(t) {
			return this._addCheck({
				kind: "email",
				...w.errToObj(t)
			});
		}
		url(t) {
			return this._addCheck({
				kind: "url",
				...w.errToObj(t)
			});
		}
		emoji(t) {
			return this._addCheck({
				kind: "emoji",
				...w.errToObj(t)
			});
		}
		uuid(t) {
			return this._addCheck({
				kind: "uuid",
				...w.errToObj(t)
			});
		}
		nanoid(t) {
			return this._addCheck({
				kind: "nanoid",
				...w.errToObj(t)
			});
		}
		cuid(t) {
			return this._addCheck({
				kind: "cuid",
				...w.errToObj(t)
			});
		}
		cuid2(t) {
			return this._addCheck({
				kind: "cuid2",
				...w.errToObj(t)
			});
		}
		ulid(t) {
			return this._addCheck({
				kind: "ulid",
				...w.errToObj(t)
			});
		}
		base64(t) {
			return this._addCheck({
				kind: "base64",
				...w.errToObj(t)
			});
		}
		base64url(t) {
			return this._addCheck({
				kind: "base64url",
				...w.errToObj(t)
			});
		}
		jwt(t) {
			return this._addCheck({
				kind: "jwt",
				...w.errToObj(t)
			});
		}
		ip(t) {
			return this._addCheck({
				kind: "ip",
				...w.errToObj(t)
			});
		}
		cidr(t) {
			return this._addCheck({
				kind: "cidr",
				...w.errToObj(t)
			});
		}
		datetime(t) {
			return typeof t == "string" ? this._addCheck({
				kind: "datetime",
				precision: null,
				offset: !1,
				local: !1,
				message: t
			}) : this._addCheck({
				kind: "datetime",
				precision: typeof t?.precision > "u" ? null : t?.precision,
				offset: t?.offset ?? !1,
				local: t?.local ?? !1,
				...w.errToObj(t?.message)
			});
		}
		date(t) {
			return this._addCheck({
				kind: "date",
				message: t
			});
		}
		time(t) {
			return typeof t == "string" ? this._addCheck({
				kind: "time",
				precision: null,
				message: t
			}) : this._addCheck({
				kind: "time",
				precision: typeof t?.precision > "u" ? null : t?.precision,
				...w.errToObj(t?.message)
			});
		}
		duration(t) {
			return this._addCheck({
				kind: "duration",
				...w.errToObj(t)
			});
		}
		regex(t, a) {
			return this._addCheck({
				kind: "regex",
				regex: t,
				...w.errToObj(a)
			});
		}
		includes(t, a) {
			return this._addCheck({
				kind: "includes",
				value: t,
				position: a?.position,
				...w.errToObj(a?.message)
			});
		}
		startsWith(t, a) {
			return this._addCheck({
				kind: "startsWith",
				value: t,
				...w.errToObj(a)
			});
		}
		endsWith(t, a) {
			return this._addCheck({
				kind: "endsWith",
				value: t,
				...w.errToObj(a)
			});
		}
		min(t, a) {
			return this._addCheck({
				kind: "min",
				value: t,
				...w.errToObj(a)
			});
		}
		max(t, a) {
			return this._addCheck({
				kind: "max",
				value: t,
				...w.errToObj(a)
			});
		}
		length(t, a) {
			return this._addCheck({
				kind: "length",
				value: t,
				...w.errToObj(a)
			});
		}
		nonempty(t) {
			return this.min(1, w.errToObj(t));
		}
		trim() {
			return new we({
				...this._def,
				checks: [...this._def.checks, { kind: "trim" }]
			});
		}
		toLowerCase() {
			return new we({
				...this._def,
				checks: [...this._def.checks, { kind: "toLowerCase" }]
			});
		}
		toUpperCase() {
			return new we({
				...this._def,
				checks: [...this._def.checks, { kind: "toUpperCase" }]
			});
		}
		get isDatetime() {
			return !!this._def.checks.find((t) => t.kind === "datetime");
		}
		get isDate() {
			return !!this._def.checks.find((t) => t.kind === "date");
		}
		get isTime() {
			return !!this._def.checks.find((t) => t.kind === "time");
		}
		get isDuration() {
			return !!this._def.checks.find((t) => t.kind === "duration");
		}
		get isEmail() {
			return !!this._def.checks.find((t) => t.kind === "email");
		}
		get isURL() {
			return !!this._def.checks.find((t) => t.kind === "url");
		}
		get isEmoji() {
			return !!this._def.checks.find((t) => t.kind === "emoji");
		}
		get isUUID() {
			return !!this._def.checks.find((t) => t.kind === "uuid");
		}
		get isNANOID() {
			return !!this._def.checks.find((t) => t.kind === "nanoid");
		}
		get isCUID() {
			return !!this._def.checks.find((t) => t.kind === "cuid");
		}
		get isCUID2() {
			return !!this._def.checks.find((t) => t.kind === "cuid2");
		}
		get isULID() {
			return !!this._def.checks.find((t) => t.kind === "ulid");
		}
		get isIP() {
			return !!this._def.checks.find((t) => t.kind === "ip");
		}
		get isCIDR() {
			return !!this._def.checks.find((t) => t.kind === "cidr");
		}
		get isBase64() {
			return !!this._def.checks.find((t) => t.kind === "base64");
		}
		get isBase64url() {
			return !!this._def.checks.find((t) => t.kind === "base64url");
		}
		get minLength() {
			let t = null;
			for (const a of this._def.checks) a.kind === "min" && (t === null || a.value > t) && (t = a.value);
			return t;
		}
		get maxLength() {
			let t = null;
			for (const a of this._def.checks) a.kind === "max" && (t === null || a.value < t) && (t = a.value);
			return t;
		}
	};
	ve.create = (e) => new ve({
		checks: [],
		typeName: x.ZodString,
		coerce: e?.coerce ?? !1,
		...$(e)
	});
	function ul(e, t) {
		const a = (e.toString().split(".")[1] || "").length, r = (t.toString().split(".")[1] || "").length, s = a > r ? a : r;
		return Number.parseInt(e.toFixed(s).replace(".", "")) % Number.parseInt(t.toFixed(s).replace(".", "")) / 10 ** s;
	}
	var Qe = class zt extends k {
		constructor() {
			super(...arguments), this.min = this.gte, this.max = this.lte, this.step = this.multipleOf;
		}
		_parse(t) {
			if (this._def.coerce && (t.data = Number(t.data)), this._getType(t) !== y.number) {
				const s = this._getOrReturnCtx(t);
				return _(s, {
					code: m.invalid_type,
					expected: y.number,
					received: s.parsedType
				}), S;
			}
			let a;
			const r = new M();
			for (const s of this._def.checks) s.kind === "int" ? R.isInteger(t.data) || (a = this._getOrReturnCtx(t, a), _(a, {
				code: m.invalid_type,
				expected: "integer",
				received: "float",
				message: s.message
			}), r.dirty()) : s.kind === "min" ? (s.inclusive ? t.data < s.value : t.data <= s.value) && (a = this._getOrReturnCtx(t, a), _(a, {
				code: m.too_small,
				minimum: s.value,
				type: "number",
				inclusive: s.inclusive,
				exact: !1,
				message: s.message
			}), r.dirty()) : s.kind === "max" ? (s.inclusive ? t.data > s.value : t.data >= s.value) && (a = this._getOrReturnCtx(t, a), _(a, {
				code: m.too_big,
				maximum: s.value,
				type: "number",
				inclusive: s.inclusive,
				exact: !1,
				message: s.message
			}), r.dirty()) : s.kind === "multipleOf" ? ul(t.data, s.value) !== 0 && (a = this._getOrReturnCtx(t, a), _(a, {
				code: m.not_multiple_of,
				multipleOf: s.value,
				message: s.message
			}), r.dirty()) : s.kind === "finite" ? Number.isFinite(t.data) || (a = this._getOrReturnCtx(t, a), _(a, {
				code: m.not_finite,
				message: s.message
			}), r.dirty()) : R.assertNever(s);
			return {
				status: r.value,
				value: t.data
			};
		}
		gte(t, a) {
			return this.setLimit("min", t, !0, w.toString(a));
		}
		gt(t, a) {
			return this.setLimit("min", t, !1, w.toString(a));
		}
		lte(t, a) {
			return this.setLimit("max", t, !0, w.toString(a));
		}
		lt(t, a) {
			return this.setLimit("max", t, !1, w.toString(a));
		}
		setLimit(t, a, r, s) {
			return new zt({
				...this._def,
				checks: [...this._def.checks, {
					kind: t,
					value: a,
					inclusive: r,
					message: w.toString(s)
				}]
			});
		}
		_addCheck(t) {
			return new zt({
				...this._def,
				checks: [...this._def.checks, t]
			});
		}
		int(t) {
			return this._addCheck({
				kind: "int",
				message: w.toString(t)
			});
		}
		positive(t) {
			return this._addCheck({
				kind: "min",
				value: 0,
				inclusive: !1,
				message: w.toString(t)
			});
		}
		negative(t) {
			return this._addCheck({
				kind: "max",
				value: 0,
				inclusive: !1,
				message: w.toString(t)
			});
		}
		nonpositive(t) {
			return this._addCheck({
				kind: "max",
				value: 0,
				inclusive: !0,
				message: w.toString(t)
			});
		}
		nonnegative(t) {
			return this._addCheck({
				kind: "min",
				value: 0,
				inclusive: !0,
				message: w.toString(t)
			});
		}
		multipleOf(t, a) {
			return this._addCheck({
				kind: "multipleOf",
				value: t,
				message: w.toString(a)
			});
		}
		finite(t) {
			return this._addCheck({
				kind: "finite",
				message: w.toString(t)
			});
		}
		safe(t) {
			return this._addCheck({
				kind: "min",
				inclusive: !0,
				value: Number.MIN_SAFE_INTEGER,
				message: w.toString(t)
			})._addCheck({
				kind: "max",
				inclusive: !0,
				value: Number.MAX_SAFE_INTEGER,
				message: w.toString(t)
			});
		}
		get minValue() {
			let t = null;
			for (const a of this._def.checks) a.kind === "min" && (t === null || a.value > t) && (t = a.value);
			return t;
		}
		get maxValue() {
			let t = null;
			for (const a of this._def.checks) a.kind === "max" && (t === null || a.value < t) && (t = a.value);
			return t;
		}
		get isInt() {
			return !!this._def.checks.find((t) => t.kind === "int" || t.kind === "multipleOf" && R.isInteger(t.value));
		}
		get isFinite() {
			let t = null, a = null;
			for (const r of this._def.checks) {
				if (r.kind === "finite" || r.kind === "int" || r.kind === "multipleOf") return !0;
				r.kind === "min" ? (a === null || r.value > a) && (a = r.value) : r.kind === "max" && (t === null || r.value < t) && (t = r.value);
			}
			return Number.isFinite(a) && Number.isFinite(t);
		}
	};
	Qe.create = (e) => new Qe({
		checks: [],
		typeName: x.ZodNumber,
		coerce: e?.coerce || !1,
		...$(e)
	});
	var et = class Ht extends k {
		constructor() {
			super(...arguments), this.min = this.gte, this.max = this.lte;
		}
		_parse(t) {
			if (this._def.coerce) try {
				t.data = BigInt(t.data);
			} catch {
				return this._getInvalidInput(t);
			}
			if (this._getType(t) !== y.bigint) return this._getInvalidInput(t);
			let a;
			const r = new M();
			for (const s of this._def.checks) s.kind === "min" ? (s.inclusive ? t.data < s.value : t.data <= s.value) && (a = this._getOrReturnCtx(t, a), _(a, {
				code: m.too_small,
				type: "bigint",
				minimum: s.value,
				inclusive: s.inclusive,
				message: s.message
			}), r.dirty()) : s.kind === "max" ? (s.inclusive ? t.data > s.value : t.data >= s.value) && (a = this._getOrReturnCtx(t, a), _(a, {
				code: m.too_big,
				type: "bigint",
				maximum: s.value,
				inclusive: s.inclusive,
				message: s.message
			}), r.dirty()) : s.kind === "multipleOf" ? t.data % s.value !== BigInt(0) && (a = this._getOrReturnCtx(t, a), _(a, {
				code: m.not_multiple_of,
				multipleOf: s.value,
				message: s.message
			}), r.dirty()) : R.assertNever(s);
			return {
				status: r.value,
				value: t.data
			};
		}
		_getInvalidInput(t) {
			const a = this._getOrReturnCtx(t);
			return _(a, {
				code: m.invalid_type,
				expected: y.bigint,
				received: a.parsedType
			}), S;
		}
		gte(t, a) {
			return this.setLimit("min", t, !0, w.toString(a));
		}
		gt(t, a) {
			return this.setLimit("min", t, !1, w.toString(a));
		}
		lte(t, a) {
			return this.setLimit("max", t, !0, w.toString(a));
		}
		lt(t, a) {
			return this.setLimit("max", t, !1, w.toString(a));
		}
		setLimit(t, a, r, s) {
			return new Ht({
				...this._def,
				checks: [...this._def.checks, {
					kind: t,
					value: a,
					inclusive: r,
					message: w.toString(s)
				}]
			});
		}
		_addCheck(t) {
			return new Ht({
				...this._def,
				checks: [...this._def.checks, t]
			});
		}
		positive(t) {
			return this._addCheck({
				kind: "min",
				value: BigInt(0),
				inclusive: !1,
				message: w.toString(t)
			});
		}
		negative(t) {
			return this._addCheck({
				kind: "max",
				value: BigInt(0),
				inclusive: !1,
				message: w.toString(t)
			});
		}
		nonpositive(t) {
			return this._addCheck({
				kind: "max",
				value: BigInt(0),
				inclusive: !0,
				message: w.toString(t)
			});
		}
		nonnegative(t) {
			return this._addCheck({
				kind: "min",
				value: BigInt(0),
				inclusive: !0,
				message: w.toString(t)
			});
		}
		multipleOf(t, a) {
			return this._addCheck({
				kind: "multipleOf",
				value: t,
				message: w.toString(a)
			});
		}
		get minValue() {
			let t = null;
			for (const a of this._def.checks) a.kind === "min" && (t === null || a.value > t) && (t = a.value);
			return t;
		}
		get maxValue() {
			let t = null;
			for (const a of this._def.checks) a.kind === "max" && (t === null || a.value < t) && (t = a.value);
			return t;
		}
	};
	et.create = (e) => new et({
		checks: [],
		typeName: x.ZodBigInt,
		coerce: e?.coerce ?? !1,
		...$(e)
	});
	var tt = class extends k {
		_parse(e) {
			if (this._def.coerce && (e.data = !!e.data), this._getType(e) !== y.boolean) {
				const t = this._getOrReturnCtx(e);
				return _(t, {
					code: m.invalid_type,
					expected: y.boolean,
					received: t.parsedType
				}), S;
			}
			return O(e.data);
		}
	};
	tt.create = (e) => new tt({
		typeName: x.ZodBoolean,
		coerce: e?.coerce || !1,
		...$(e)
	});
	var at = class Od extends k {
		_parse(t) {
			if (this._def.coerce && (t.data = new Date(t.data)), this._getType(t) !== y.date) {
				const s = this._getOrReturnCtx(t);
				return _(s, {
					code: m.invalid_type,
					expected: y.date,
					received: s.parsedType
				}), S;
			}
			if (Number.isNaN(t.data.getTime())) return _(this._getOrReturnCtx(t), { code: m.invalid_date }), S;
			const a = new M();
			let r;
			for (const s of this._def.checks) s.kind === "min" ? t.data.getTime() < s.value && (r = this._getOrReturnCtx(t, r), _(r, {
				code: m.too_small,
				message: s.message,
				inclusive: !0,
				exact: !1,
				minimum: s.value,
				type: "date"
			}), a.dirty()) : s.kind === "max" ? t.data.getTime() > s.value && (r = this._getOrReturnCtx(t, r), _(r, {
				code: m.too_big,
				message: s.message,
				inclusive: !0,
				exact: !1,
				maximum: s.value,
				type: "date"
			}), a.dirty()) : R.assertNever(s);
			return {
				status: a.value,
				value: new Date(t.data.getTime())
			};
		}
		_addCheck(t) {
			return new Od({
				...this._def,
				checks: [...this._def.checks, t]
			});
		}
		min(t, a) {
			return this._addCheck({
				kind: "min",
				value: t.getTime(),
				message: w.toString(a)
			});
		}
		max(t, a) {
			return this._addCheck({
				kind: "max",
				value: t.getTime(),
				message: w.toString(a)
			});
		}
		get minDate() {
			let t = null;
			for (const a of this._def.checks) a.kind === "min" && (t === null || a.value > t) && (t = a.value);
			return t != null ? new Date(t) : null;
		}
		get maxDate() {
			let t = null;
			for (const a of this._def.checks) a.kind === "max" && (t === null || a.value < t) && (t = a.value);
			return t != null ? new Date(t) : null;
		}
	};
	at.create = (e) => new at({
		checks: [],
		coerce: e?.coerce || !1,
		typeName: x.ZodDate,
		...$(e)
	});
	var rt = class extends k {
		_parse(e) {
			if (this._getType(e) !== y.symbol) {
				const t = this._getOrReturnCtx(e);
				return _(t, {
					code: m.invalid_type,
					expected: y.symbol,
					received: t.parsedType
				}), S;
			}
			return O(e.data);
		}
	};
	rt.create = (e) => new rt({
		typeName: x.ZodSymbol,
		...$(e)
	});
	var Se = class extends k {
		_parse(e) {
			if (this._getType(e) !== y.undefined) {
				const t = this._getOrReturnCtx(e);
				return _(t, {
					code: m.invalid_type,
					expected: y.undefined,
					received: t.parsedType
				}), S;
			}
			return O(e.data);
		}
	};
	Se.create = (e) => new Se({
		typeName: x.ZodUndefined,
		...$(e)
	});
	var xe = class extends k {
		_parse(e) {
			if (this._getType(e) !== y.null) {
				const t = this._getOrReturnCtx(e);
				return _(t, {
					code: m.invalid_type,
					expected: y.null,
					received: t.parsedType
				}), S;
			}
			return O(e.data);
		}
	};
	xe.create = (e) => new xe({
		typeName: x.ZodNull,
		...$(e)
	});
	var st = class extends k {
		constructor() {
			super(...arguments), this._any = !0;
		}
		_parse(e) {
			return O(e.data);
		}
	};
	st.create = (e) => new st({
		typeName: x.ZodAny,
		...$(e)
	});
	var se = class extends k {
		constructor() {
			super(...arguments), this._unknown = !0;
		}
		_parse(e) {
			return O(e.data);
		}
	};
	se.create = (e) => new se({
		typeName: x.ZodUnknown,
		...$(e)
	});
	var K = class extends k {
		_parse(e) {
			const t = this._getOrReturnCtx(e);
			return _(t, {
				code: m.invalid_type,
				expected: y.never,
				received: t.parsedType
			}), S;
		}
	};
	K.create = (e) => new K({
		typeName: x.ZodNever,
		...$(e)
	});
	var it = class extends k {
		_parse(e) {
			if (this._getType(e) !== y.undefined) {
				const t = this._getOrReturnCtx(e);
				return _(t, {
					code: m.invalid_type,
					expected: y.void,
					received: t.parsedType
				}), S;
			}
			return O(e.data);
		}
	};
	it.create = (e) => new it({
		typeName: x.ZodVoid,
		...$(e)
	});
	var ie = class Ge extends k {
		_parse(t) {
			const { ctx: a, status: r } = this._processInputParams(t), s = this._def;
			if (a.parsedType !== y.array) return _(a, {
				code: m.invalid_type,
				expected: y.array,
				received: a.parsedType
			}), S;
			if (s.exactLength !== null) {
				const c = a.data.length > s.exactLength.value, l = a.data.length < s.exactLength.value;
				(c || l) && (_(a, {
					code: c ? m.too_big : m.too_small,
					minimum: l ? s.exactLength.value : void 0,
					maximum: c ? s.exactLength.value : void 0,
					type: "array",
					inclusive: !0,
					exact: !0,
					message: s.exactLength.message
				}), r.dirty());
			}
			if (s.minLength !== null && a.data.length < s.minLength.value && (_(a, {
				code: m.too_small,
				minimum: s.minLength.value,
				type: "array",
				inclusive: !0,
				exact: !1,
				message: s.minLength.message
			}), r.dirty()), s.maxLength !== null && a.data.length > s.maxLength.value && (_(a, {
				code: m.too_big,
				maximum: s.maxLength.value,
				type: "array",
				inclusive: !0,
				exact: !1,
				message: s.maxLength.message
			}), r.dirty()), a.common.async) return Promise.all([...a.data].map((c, l) => s.type._parseAsync(new U(a, c, a.path, l)))).then((c) => M.mergeArray(r, c));
			const o = [...a.data].map((c, l) => s.type._parseSync(new U(a, c, a.path, l)));
			return M.mergeArray(r, o);
		}
		get element() {
			return this._def.type;
		}
		min(t, a) {
			return new Ge({
				...this._def,
				minLength: {
					value: t,
					message: w.toString(a)
				}
			});
		}
		max(t, a) {
			return new Ge({
				...this._def,
				maxLength: {
					value: t,
					message: w.toString(a)
				}
			});
		}
		length(t, a) {
			return new Ge({
				...this._def,
				exactLength: {
					value: t,
					message: w.toString(a)
				}
			});
		}
		nonempty(t) {
			return this.min(1, t);
		}
	};
	ie.create = (e, t) => new ie({
		type: e,
		minLength: null,
		maxLength: null,
		exactLength: null,
		typeName: x.ZodArray,
		...$(t)
	});
	function ne(e) {
		if (e instanceof B) {
			const t = {};
			for (const a in e.shape) {
				const r = e.shape[a];
				t[a] = H.create(ne(r));
			}
			return new B({
				...e._def,
				shape: () => t
			});
		} else return e instanceof ie ? new ie({
			...e._def,
			type: ne(e.element)
		}) : e instanceof H ? H.create(ne(e.unwrap())) : e instanceof X ? X.create(ne(e.unwrap())) : e instanceof Y ? Y.create(e.items.map((t) => ne(t))) : e;
	}
	var B = class q extends k {
		constructor() {
			super(...arguments), this._cached = null, this.nonstrict = this.passthrough, this.augment = this.extend;
		}
		_getCached() {
			if (this._cached !== null) return this._cached;
			const t = this._def.shape(), a = R.objectKeys(t);
			return this._cached = {
				shape: t,
				keys: a
			}, this._cached;
		}
		_parse(t) {
			if (this._getType(t) !== y.object) {
				const p = this._getOrReturnCtx(t);
				return _(p, {
					code: m.invalid_type,
					expected: y.object,
					received: p.parsedType
				}), S;
			}
			const { status: a, ctx: r } = this._processInputParams(t), { shape: s, keys: o } = this._getCached(), c = [];
			if (!(this._def.catchall instanceof K && this._def.unknownKeys === "strip")) for (const p in r.data) o.includes(p) || c.push(p);
			const l = [];
			for (const p of o) {
				const f = s[p], C = r.data[p];
				l.push({
					key: {
						status: "valid",
						value: p
					},
					value: f._parse(new U(r, C, r.path, p)),
					alwaysSet: p in r.data
				});
			}
			if (this._def.catchall instanceof K) {
				const p = this._def.unknownKeys;
				if (p === "passthrough") for (const f of c) l.push({
					key: {
						status: "valid",
						value: f
					},
					value: {
						status: "valid",
						value: r.data[f]
					}
				});
				else if (p === "strict") c.length > 0 && (_(r, {
					code: m.unrecognized_keys,
					keys: c
				}), a.dirty());
				else if (p !== "strip") throw new Error("Internal ZodObject error: invalid unknownKeys value.");
			} else {
				const p = this._def.catchall;
				for (const f of c) {
					const C = r.data[f];
					l.push({
						key: {
							status: "valid",
							value: f
						},
						value: p._parse(new U(r, C, r.path, f)),
						alwaysSet: f in r.data
					});
				}
			}
			return r.common.async ? Promise.resolve().then(async () => {
				const p = [];
				for (const f of l) {
					const C = await f.key, E = await f.value;
					p.push({
						key: C,
						value: E,
						alwaysSet: f.alwaysSet
					});
				}
				return p;
			}).then((p) => M.mergeObjectSync(a, p)) : M.mergeObjectSync(a, l);
		}
		get shape() {
			return this._def.shape();
		}
		strict(t) {
			return w.errToObj, new q({
				...this._def,
				unknownKeys: "strict",
				...t !== void 0 ? { errorMap: (a, r) => {
					const s = this._def.errorMap?.(a, r).message ?? r.defaultError;
					return a.code === "unrecognized_keys" ? { message: w.errToObj(t).message ?? s } : { message: s };
				} } : {}
			});
		}
		strip() {
			return new q({
				...this._def,
				unknownKeys: "strip"
			});
		}
		passthrough() {
			return new q({
				...this._def,
				unknownKeys: "passthrough"
			});
		}
		extend(t) {
			return new q({
				...this._def,
				shape: () => ({
					...this._def.shape(),
					...t
				})
			});
		}
		merge(t) {
			return new q({
				unknownKeys: t._def.unknownKeys,
				catchall: t._def.catchall,
				shape: () => ({
					...this._def.shape(),
					...t._def.shape()
				}),
				typeName: x.ZodObject
			});
		}
		setKey(t, a) {
			return this.augment({ [t]: a });
		}
		catchall(t) {
			return new q({
				...this._def,
				catchall: t
			});
		}
		pick(t) {
			const a = {};
			for (const r of R.objectKeys(t)) t[r] && this.shape[r] && (a[r] = this.shape[r]);
			return new q({
				...this._def,
				shape: () => a
			});
		}
		omit(t) {
			const a = {};
			for (const r of R.objectKeys(this.shape)) t[r] || (a[r] = this.shape[r]);
			return new q({
				...this._def,
				shape: () => a
			});
		}
		deepPartial() {
			return ne(this);
		}
		partial(t) {
			const a = {};
			for (const r of R.objectKeys(this.shape)) {
				const s = this.shape[r];
				t && !t[r] ? a[r] = s : a[r] = s.optional();
			}
			return new q({
				...this._def,
				shape: () => a
			});
		}
		required(t) {
			const a = {};
			for (const r of R.objectKeys(this.shape)) if (t && !t[r]) a[r] = this.shape[r];
			else {
				let s = this.shape[r];
				for (; s instanceof H;) s = s._def.innerType;
				a[r] = s;
			}
			return new q({
				...this._def,
				shape: () => a
			});
		}
		keyof() {
			return ia(R.objectKeys(this.shape));
		}
	};
	B.create = (e, t) => new B({
		shape: () => e,
		unknownKeys: "strip",
		catchall: K.create(),
		typeName: x.ZodObject,
		...$(t)
	}), B.strictCreate = (e, t) => new B({
		shape: () => e,
		unknownKeys: "strict",
		catchall: K.create(),
		typeName: x.ZodObject,
		...$(t)
	}), B.lazycreate = (e, t) => new B({
		shape: e,
		unknownKeys: "strip",
		catchall: K.create(),
		typeName: x.ZodObject,
		...$(t)
	});
	var Te = class extends k {
		_parse(e) {
			const { ctx: t } = this._processInputParams(e), a = this._def.options;
			function r(s) {
				for (const c of s) if (c.result.status === "valid") return c.result;
				for (const c of s) if (c.result.status === "dirty") return t.common.issues.push(...c.ctx.common.issues), c.result;
				const o = s.map((c) => new Z(c.ctx.common.issues));
				return _(t, {
					code: m.invalid_union,
					unionErrors: o
				}), S;
			}
			if (t.common.async) return Promise.all(a.map(async (s) => {
				const o = {
					...t,
					common: {
						...t.common,
						issues: []
					},
					parent: null
				};
				return {
					result: await s._parseAsync({
						data: t.data,
						path: t.path,
						parent: o
					}),
					ctx: o
				};
			})).then(r);
			{
				let s;
				const o = [];
				for (const l of a) {
					const p = {
						...t,
						common: {
							...t.common,
							issues: []
						},
						parent: null
					}, f = l._parseSync({
						data: t.data,
						path: t.path,
						parent: p
					});
					if (f.status === "valid") return f;
					f.status === "dirty" && !s && (s = {
						result: f,
						ctx: p
					}), p.common.issues.length && o.push(p.common.issues);
				}
				if (s) return t.common.issues.push(...s.ctx.common.issues), s.result;
				const c = o.map((l) => new Z(l));
				return _(t, {
					code: m.invalid_union,
					unionErrors: c
				}), S;
			}
		}
		get options() {
			return this._def.options;
		}
	};
	Te.create = (e, t) => new Te({
		options: e,
		typeName: x.ZodUnion,
		...$(t)
	});
	const W = (e) => e instanceof ke ? W(e.schema) : e instanceof z ? W(e.innerType()) : e instanceof Re ? [e.value] : e instanceof Ce ? e.options : e instanceof Ie ? R.objectValues(e.enum) : e instanceof Pe ? W(e._def.innerType) : e instanceof Se ? [void 0] : e instanceof xe ? [null] : e instanceof H ? [void 0, ...W(e.unwrap())] : e instanceof X ? [null, ...W(e.unwrap())] : e instanceof na || e instanceof Ae ? W(e.unwrap()) : e instanceof Ee ? W(e._def.innerType) : [];
	var hl = class Nd extends k {
		_parse(t) {
			const { ctx: a } = this._processInputParams(t);
			if (a.parsedType !== y.object) return _(a, {
				code: m.invalid_type,
				expected: y.object,
				received: a.parsedType
			}), S;
			const r = this.discriminator, s = a.data[r], o = this.optionsMap.get(s);
			return o ? a.common.async ? o._parseAsync({
				data: a.data,
				path: a.path,
				parent: a
			}) : o._parseSync({
				data: a.data,
				path: a.path,
				parent: a
			}) : (_(a, {
				code: m.invalid_union_discriminator,
				options: Array.from(this.optionsMap.keys()),
				path: [r]
			}), S);
		}
		get discriminator() {
			return this._def.discriminator;
		}
		get options() {
			return this._def.options;
		}
		get optionsMap() {
			return this._def.optionsMap;
		}
		static create(t, a, r) {
			const s = /* @__PURE__ */ new Map();
			for (const o of a) {
				const c = W(o.shape[t]);
				if (!c.length) throw new Error(\`A discriminator value for key \\\`\${t}\\\` could not be extracted from all schema options\`);
				for (const l of c) {
					if (s.has(l)) throw new Error(\`Discriminator property \${String(t)} has duplicate value \${String(l)}\`);
					s.set(l, o);
				}
			}
			return new Nd({
				typeName: x.ZodDiscriminatedUnion,
				discriminator: t,
				options: a,
				optionsMap: s,
				...$(r)
			});
		}
	};
	function nt(e, t) {
		const a = J(e), r = J(t);
		if (e === t) return {
			valid: !0,
			data: e
		};
		if (a === y.object && r === y.object) {
			const s = R.objectKeys(t), o = R.objectKeys(e).filter((l) => s.indexOf(l) !== -1), c = {
				...e,
				...t
			};
			for (const l of o) {
				const p = nt(e[l], t[l]);
				if (!p.valid) return { valid: !1 };
				c[l] = p.data;
			}
			return {
				valid: !0,
				data: c
			};
		} else if (a === y.array && r === y.array) {
			if (e.length !== t.length) return { valid: !1 };
			const s = [];
			for (let o = 0; o < e.length; o++) {
				const c = e[o], l = t[o], p = nt(c, l);
				if (!p.valid) return { valid: !1 };
				s.push(p.data);
			}
			return {
				valid: !0,
				data: s
			};
		} else return a === y.date && r === y.date && +e == +t ? {
			valid: !0,
			data: e
		} : { valid: !1 };
	}
	var $e = class extends k {
		_parse(e) {
			const { status: t, ctx: a } = this._processInputParams(e), r = (s, o) => {
				if (ea(s) || ea(o)) return S;
				const c = nt(s.value, o.value);
				return c.valid ? ((ta(s) || ta(o)) && t.dirty(), {
					status: t.value,
					value: c.data
				}) : (_(a, { code: m.invalid_intersection_types }), S);
			};
			return a.common.async ? Promise.all([this._def.left._parseAsync({
				data: a.data,
				path: a.path,
				parent: a
			}), this._def.right._parseAsync({
				data: a.data,
				path: a.path,
				parent: a
			})]).then(([s, o]) => r(s, o)) : r(this._def.left._parseSync({
				data: a.data,
				path: a.path,
				parent: a
			}), this._def.right._parseSync({
				data: a.data,
				path: a.path,
				parent: a
			}));
		}
	};
	$e.create = (e, t, a) => new $e({
		left: e,
		right: t,
		typeName: x.ZodIntersection,
		...$(a)
	});
	var Y = class Md extends k {
		_parse(t) {
			const { status: a, ctx: r } = this._processInputParams(t);
			if (r.parsedType !== y.array) return _(r, {
				code: m.invalid_type,
				expected: y.array,
				received: r.parsedType
			}), S;
			if (r.data.length < this._def.items.length) return _(r, {
				code: m.too_small,
				minimum: this._def.items.length,
				inclusive: !0,
				exact: !1,
				type: "array"
			}), S;
			!this._def.rest && r.data.length > this._def.items.length && (_(r, {
				code: m.too_big,
				maximum: this._def.items.length,
				inclusive: !0,
				exact: !1,
				type: "array"
			}), a.dirty());
			const s = [...r.data].map((o, c) => {
				const l = this._def.items[c] || this._def.rest;
				return l ? l._parse(new U(r, o, r.path, c)) : null;
			}).filter((o) => !!o);
			return r.common.async ? Promise.all(s).then((o) => M.mergeArray(a, o)) : M.mergeArray(a, s);
		}
		get items() {
			return this._def.items;
		}
		rest(t) {
			return new Md({
				...this._def,
				rest: t
			});
		}
	};
	Y.create = (e, t) => {
		if (!Array.isArray(e)) throw new Error("You must pass an array of schemas to z.tuple([ ... ])");
		return new Y({
			items: e,
			typeName: x.ZodTuple,
			rest: null,
			...$(t)
		});
	};
	var ml = class Gt extends k {
		get keySchema() {
			return this._def.keyType;
		}
		get valueSchema() {
			return this._def.valueType;
		}
		_parse(t) {
			const { status: a, ctx: r } = this._processInputParams(t);
			if (r.parsedType !== y.object) return _(r, {
				code: m.invalid_type,
				expected: y.object,
				received: r.parsedType
			}), S;
			const s = [], o = this._def.keyType, c = this._def.valueType;
			for (const l in r.data) s.push({
				key: o._parse(new U(r, l, r.path, l)),
				value: c._parse(new U(r, r.data[l], r.path, l)),
				alwaysSet: l in r.data
			});
			return r.common.async ? M.mergeObjectAsync(a, s) : M.mergeObjectSync(a, s);
		}
		get element() {
			return this._def.valueType;
		}
		static create(t, a, r) {
			return a instanceof k ? new Gt({
				keyType: t,
				valueType: a,
				typeName: x.ZodRecord,
				...$(r)
			}) : new Gt({
				keyType: ve.create(),
				valueType: t,
				typeName: x.ZodRecord,
				...$(a)
			});
		}
	}, ot = class extends k {
		get keySchema() {
			return this._def.keyType;
		}
		get valueSchema() {
			return this._def.valueType;
		}
		_parse(e) {
			const { status: t, ctx: a } = this._processInputParams(e);
			if (a.parsedType !== y.map) return _(a, {
				code: m.invalid_type,
				expected: y.map,
				received: a.parsedType
			}), S;
			const r = this._def.keyType, s = this._def.valueType, o = [...a.data.entries()].map(([c, l], p) => ({
				key: r._parse(new U(a, c, a.path, [p, "key"])),
				value: s._parse(new U(a, l, a.path, [p, "value"]))
			}));
			if (a.common.async) {
				const c = /* @__PURE__ */ new Map();
				return Promise.resolve().then(async () => {
					for (const l of o) {
						const p = await l.key, f = await l.value;
						if (p.status === "aborted" || f.status === "aborted") return S;
						(p.status === "dirty" || f.status === "dirty") && t.dirty(), c.set(p.value, f.value);
					}
					return {
						status: t.value,
						value: c
					};
				});
			} else {
				const c = /* @__PURE__ */ new Map();
				for (const l of o) {
					const p = l.key, f = l.value;
					if (p.status === "aborted" || f.status === "aborted") return S;
					(p.status === "dirty" || f.status === "dirty") && t.dirty(), c.set(p.value, f.value);
				}
				return {
					status: t.value,
					value: c
				};
			}
		}
	};
	ot.create = (e, t, a) => new ot({
		valueType: t,
		keyType: e,
		typeName: x.ZodMap,
		...$(a)
	});
	var ct = class Jt extends k {
		_parse(t) {
			const { status: a, ctx: r } = this._processInputParams(t);
			if (r.parsedType !== y.set) return _(r, {
				code: m.invalid_type,
				expected: y.set,
				received: r.parsedType
			}), S;
			const s = this._def;
			s.minSize !== null && r.data.size < s.minSize.value && (_(r, {
				code: m.too_small,
				minimum: s.minSize.value,
				type: "set",
				inclusive: !0,
				exact: !1,
				message: s.minSize.message
			}), a.dirty()), s.maxSize !== null && r.data.size > s.maxSize.value && (_(r, {
				code: m.too_big,
				maximum: s.maxSize.value,
				type: "set",
				inclusive: !0,
				exact: !1,
				message: s.maxSize.message
			}), a.dirty());
			const o = this._def.valueType;
			function c(p) {
				const f = /* @__PURE__ */ new Set();
				for (const C of p) {
					if (C.status === "aborted") return S;
					C.status === "dirty" && a.dirty(), f.add(C.value);
				}
				return {
					status: a.value,
					value: f
				};
			}
			const l = [...r.data.values()].map((p, f) => o._parse(new U(r, p, r.path, f)));
			return r.common.async ? Promise.all(l).then((p) => c(p)) : c(l);
		}
		min(t, a) {
			return new Jt({
				...this._def,
				minSize: {
					value: t,
					message: w.toString(a)
				}
			});
		}
		max(t, a) {
			return new Jt({
				...this._def,
				maxSize: {
					value: t,
					message: w.toString(a)
				}
			});
		}
		size(t, a) {
			return this.min(t, a).max(t, a);
		}
		nonempty(t) {
			return this.min(1, t);
		}
	};
	ct.create = (e, t) => new ct({
		valueType: e,
		minSize: null,
		maxSize: null,
		typeName: x.ZodSet,
		...$(t)
	});
	var pl = class Je extends k {
		constructor() {
			super(...arguments), this.validate = this.implement;
		}
		_parse(t) {
			const { ctx: a } = this._processInputParams(t);
			if (a.parsedType !== y.function) return _(a, {
				code: m.invalid_type,
				expected: y.function,
				received: a.parsedType
			}), S;
			function r(l, p) {
				return Ye({
					data: l,
					path: a.path,
					errorMaps: [
						a.common.contextualErrorMap,
						a.schemaErrorMap,
						Ke(),
						de
					].filter((f) => !!f),
					issueData: {
						code: m.invalid_arguments,
						argumentsError: p
					}
				});
			}
			function s(l, p) {
				return Ye({
					data: l,
					path: a.path,
					errorMaps: [
						a.common.contextualErrorMap,
						a.schemaErrorMap,
						Ke(),
						de
					].filter((f) => !!f),
					issueData: {
						code: m.invalid_return_type,
						returnTypeError: p
					}
				});
			}
			const o = { errorMap: a.common.contextualErrorMap }, c = a.data;
			if (this._def.returns instanceof ue) {
				const l = this;
				return O(async function(...p) {
					const f = new Z([]), C = await l._def.args.parseAsync(p, o).catch((N) => {
						throw f.addIssue(r(p, N)), f;
					}), E = await Reflect.apply(c, this, C);
					return await l._def.returns._def.type.parseAsync(E, o).catch((N) => {
						throw f.addIssue(s(E, N)), f;
					});
				});
			} else {
				const l = this;
				return O(function(...p) {
					const f = l._def.args.safeParse(p, o);
					if (!f.success) throw new Z([r(p, f.error)]);
					const C = Reflect.apply(c, this, f.data), E = l._def.returns.safeParse(C, o);
					if (!E.success) throw new Z([s(C, E.error)]);
					return E.data;
				});
			}
		}
		parameters() {
			return this._def.args;
		}
		returnType() {
			return this._def.returns;
		}
		args(...t) {
			return new Je({
				...this._def,
				args: Y.create(t).rest(se.create())
			});
		}
		returns(t) {
			return new Je({
				...this._def,
				returns: t
			});
		}
		implement(t) {
			return this.parse(t);
		}
		strictImplement(t) {
			return this.parse(t);
		}
		static create(t, a, r) {
			return new Je({
				args: t || Y.create([]).rest(se.create()),
				returns: a || se.create(),
				typeName: x.ZodFunction,
				...$(r)
			});
		}
	}, ke = class extends k {
		get schema() {
			return this._def.getter();
		}
		_parse(e) {
			const { ctx: t } = this._processInputParams(e);
			return this._def.getter()._parse({
				data: t.data,
				path: t.path,
				parent: t
			});
		}
	};
	ke.create = (e, t) => new ke({
		getter: e,
		typeName: x.ZodLazy,
		...$(t)
	});
	var Re = class extends k {
		_parse(e) {
			if (e.data !== this._def.value) {
				const t = this._getOrReturnCtx(e);
				return _(t, {
					received: t.data,
					code: m.invalid_literal,
					expected: this._def.value
				}), S;
			}
			return {
				status: "valid",
				value: e.data
			};
		}
		get value() {
			return this._def.value;
		}
	};
	Re.create = (e, t) => new Re({
		value: e,
		typeName: x.ZodLiteral,
		...$(t)
	});
	function ia(e, t) {
		return new Ce({
			values: e,
			typeName: x.ZodEnum,
			...$(t)
		});
	}
	var Ce = class Kt extends k {
		_parse(t) {
			if (typeof t.data != "string") {
				const a = this._getOrReturnCtx(t), r = this._def.values;
				return _(a, {
					expected: R.joinValues(r),
					received: a.parsedType,
					code: m.invalid_type
				}), S;
			}
			if (this._cache || (this._cache = new Set(this._def.values)), !this._cache.has(t.data)) {
				const a = this._getOrReturnCtx(t), r = this._def.values;
				return _(a, {
					received: a.data,
					code: m.invalid_enum_value,
					options: r
				}), S;
			}
			return O(t.data);
		}
		get options() {
			return this._def.values;
		}
		get enum() {
			const t = {};
			for (const a of this._def.values) t[a] = a;
			return t;
		}
		get Values() {
			const t = {};
			for (const a of this._def.values) t[a] = a;
			return t;
		}
		get Enum() {
			const t = {};
			for (const a of this._def.values) t[a] = a;
			return t;
		}
		extract(t, a = this._def) {
			return Kt.create(t, {
				...this._def,
				...a
			});
		}
		exclude(t, a = this._def) {
			return Kt.create(this.options.filter((r) => !t.includes(r)), {
				...this._def,
				...a
			});
		}
	};
	Ce.create = ia;
	var Ie = class extends k {
		_parse(e) {
			const t = R.getValidEnumValues(this._def.values), a = this._getOrReturnCtx(e);
			if (a.parsedType !== y.string && a.parsedType !== y.number) {
				const r = R.objectValues(t);
				return _(a, {
					expected: R.joinValues(r),
					received: a.parsedType,
					code: m.invalid_type
				}), S;
			}
			if (this._cache || (this._cache = new Set(R.getValidEnumValues(this._def.values))), !this._cache.has(e.data)) {
				const r = R.objectValues(t);
				return _(a, {
					received: a.data,
					code: m.invalid_enum_value,
					options: r
				}), S;
			}
			return O(e.data);
		}
		get enum() {
			return this._def.values;
		}
	};
	Ie.create = (e, t) => new Ie({
		values: e,
		typeName: x.ZodNativeEnum,
		...$(t)
	});
	var ue = class extends k {
		unwrap() {
			return this._def.type;
		}
		_parse(e) {
			const { ctx: t } = this._processInputParams(e);
			return t.parsedType !== y.promise && t.common.async === !1 ? (_(t, {
				code: m.invalid_type,
				expected: y.promise,
				received: t.parsedType
			}), S) : O((t.parsedType === y.promise ? t.data : Promise.resolve(t.data)).then((a) => this._def.type.parseAsync(a, {
				path: t.path,
				errorMap: t.common.contextualErrorMap
			})));
		}
	};
	ue.create = (e, t) => new ue({
		type: e,
		typeName: x.ZodPromise,
		...$(t)
	});
	var z = class extends k {
		innerType() {
			return this._def.schema;
		}
		sourceType() {
			return this._def.schema._def.typeName === x.ZodEffects ? this._def.schema.sourceType() : this._def.schema;
		}
		_parse(e) {
			const { status: t, ctx: a } = this._processInputParams(e), r = this._def.effect || null, s = {
				addIssue: (o) => {
					_(a, o), o.fatal ? t.abort() : t.dirty();
				},
				get path() {
					return a.path;
				}
			};
			if (s.addIssue = s.addIssue.bind(s), r.type === "preprocess") {
				const o = r.transform(a.data, s);
				if (a.common.async) return Promise.resolve(o).then(async (c) => {
					if (t.value === "aborted") return S;
					const l = await this._def.schema._parseAsync({
						data: c,
						path: a.path,
						parent: a
					});
					return l.status === "aborted" ? S : l.status === "dirty" || t.value === "dirty" ? le(l.value) : l;
				});
				{
					if (t.value === "aborted") return S;
					const c = this._def.schema._parseSync({
						data: o,
						path: a.path,
						parent: a
					});
					return c.status === "aborted" ? S : c.status === "dirty" || t.value === "dirty" ? le(c.value) : c;
				}
			}
			if (r.type === "refinement") {
				const o = (c) => {
					const l = r.refinement(c, s);
					if (a.common.async) return Promise.resolve(l);
					if (l instanceof Promise) throw new Error("Async refinement encountered during synchronous parse operation. Use .parseAsync instead.");
					return c;
				};
				if (a.common.async === !1) {
					const c = this._def.schema._parseSync({
						data: a.data,
						path: a.path,
						parent: a
					});
					return c.status === "aborted" ? S : (c.status === "dirty" && t.dirty(), o(c.value), {
						status: t.value,
						value: c.value
					});
				} else return this._def.schema._parseAsync({
					data: a.data,
					path: a.path,
					parent: a
				}).then((c) => c.status === "aborted" ? S : (c.status === "dirty" && t.dirty(), o(c.value).then(() => ({
					status: t.value,
					value: c.value
				}))));
			}
			if (r.type === "transform") if (a.common.async === !1) {
				const o = this._def.schema._parseSync({
					data: a.data,
					path: a.path,
					parent: a
				});
				if (!re(o)) return S;
				const c = r.transform(o.value, s);
				if (c instanceof Promise) throw new Error("Asynchronous transform encountered during synchronous parse operation. Use .parseAsync instead.");
				return {
					status: t.value,
					value: c
				};
			} else return this._def.schema._parseAsync({
				data: a.data,
				path: a.path,
				parent: a
			}).then((o) => re(o) ? Promise.resolve(r.transform(o.value, s)).then((c) => ({
				status: t.value,
				value: c
			})) : S);
			R.assertNever(r);
		}
	};
	z.create = (e, t, a) => new z({
		schema: e,
		typeName: x.ZodEffects,
		effect: t,
		...$(a)
	}), z.createWithPreprocess = (e, t, a) => new z({
		schema: t,
		effect: {
			type: "preprocess",
			transform: e
		},
		typeName: x.ZodEffects,
		...$(a)
	});
	var H = class extends k {
		_parse(e) {
			return this._getType(e) === y.undefined ? O(void 0) : this._def.innerType._parse(e);
		}
		unwrap() {
			return this._def.innerType;
		}
	};
	H.create = (e, t) => new H({
		innerType: e,
		typeName: x.ZodOptional,
		...$(t)
	});
	var X = class extends k {
		_parse(e) {
			return this._getType(e) === y.null ? O(null) : this._def.innerType._parse(e);
		}
		unwrap() {
			return this._def.innerType;
		}
	};
	X.create = (e, t) => new X({
		innerType: e,
		typeName: x.ZodNullable,
		...$(t)
	});
	var Pe = class extends k {
		_parse(e) {
			const { ctx: t } = this._processInputParams(e);
			let a = t.data;
			return t.parsedType === y.undefined && (a = this._def.defaultValue()), this._def.innerType._parse({
				data: a,
				path: t.path,
				parent: t
			});
		}
		removeDefault() {
			return this._def.innerType;
		}
	};
	Pe.create = (e, t) => new Pe({
		innerType: e,
		typeName: x.ZodDefault,
		defaultValue: typeof t.default == "function" ? t.default : () => t.default,
		...$(t)
	});
	var Ee = class extends k {
		_parse(e) {
			const { ctx: t } = this._processInputParams(e), a = {
				...t,
				common: {
					...t.common,
					issues: []
				}
			}, r = this._def.innerType._parse({
				data: a.data,
				path: a.path,
				parent: { ...a }
			});
			return ge(r) ? r.then((s) => ({
				status: "valid",
				value: s.status === "valid" ? s.value : this._def.catchValue({
					get error() {
						return new Z(a.common.issues);
					},
					input: a.data
				})
			})) : {
				status: "valid",
				value: r.status === "valid" ? r.value : this._def.catchValue({
					get error() {
						return new Z(a.common.issues);
					},
					input: a.data
				})
			};
		}
		removeCatch() {
			return this._def.innerType;
		}
	};
	Ee.create = (e, t) => new Ee({
		innerType: e,
		typeName: x.ZodCatch,
		catchValue: typeof t.catch == "function" ? t.catch : () => t.catch,
		...$(t)
	});
	var dt = class extends k {
		_parse(e) {
			if (this._getType(e) !== y.nan) {
				const t = this._getOrReturnCtx(e);
				return _(t, {
					code: m.invalid_type,
					expected: y.nan,
					received: t.parsedType
				}), S;
			}
			return {
				status: "valid",
				value: e.data
			};
		}
	};
	dt.create = (e) => new dt({
		typeName: x.ZodNaN,
		...$(e)
	});
	var na = class extends k {
		_parse(e) {
			const { ctx: t } = this._processInputParams(e), a = t.data;
			return this._def.type._parse({
				data: a,
				path: t.path,
				parent: t
			});
		}
		unwrap() {
			return this._def.type;
		}
	}, oa = class Dd extends k {
		_parse(t) {
			const { status: a, ctx: r } = this._processInputParams(t);
			if (r.common.async) return (async () => {
				const o = await this._def.in._parseAsync({
					data: r.data,
					path: r.path,
					parent: r
				});
				return o.status === "aborted" ? S : o.status === "dirty" ? (a.dirty(), le(o.value)) : this._def.out._parseAsync({
					data: o.value,
					path: r.path,
					parent: r
				});
			})();
			{
				const s = this._def.in._parseSync({
					data: r.data,
					path: r.path,
					parent: r
				});
				return s.status === "aborted" ? S : s.status === "dirty" ? (a.dirty(), {
					status: "dirty",
					value: s.value
				}) : this._def.out._parseSync({
					data: s.value,
					path: r.path,
					parent: r
				});
			}
		}
		static create(t, a) {
			return new Dd({
				in: t,
				out: a,
				typeName: x.ZodPipeline
			});
		}
	}, Ae = class extends k {
		_parse(e) {
			const t = this._def.innerType._parse(e), a = (r) => (re(r) && (r.value = Object.freeze(r.value)), r);
			return ge(t) ? t.then((r) => a(r)) : a(t);
		}
		unwrap() {
			return this._def.innerType;
		}
	};
	Ae.create = (e, t) => new Ae({
		innerType: e,
		typeName: x.ZodReadonly,
		...$(t)
	});
	B.lazycreate;
	var x;
	(function(e) {
		e.ZodString = "ZodString", e.ZodNumber = "ZodNumber", e.ZodNaN = "ZodNaN", e.ZodBigInt = "ZodBigInt", e.ZodBoolean = "ZodBoolean", e.ZodDate = "ZodDate", e.ZodSymbol = "ZodSymbol", e.ZodUndefined = "ZodUndefined", e.ZodNull = "ZodNull", e.ZodAny = "ZodAny", e.ZodUnknown = "ZodUnknown", e.ZodNever = "ZodNever", e.ZodVoid = "ZodVoid", e.ZodArray = "ZodArray", e.ZodObject = "ZodObject", e.ZodUnion = "ZodUnion", e.ZodDiscriminatedUnion = "ZodDiscriminatedUnion", e.ZodIntersection = "ZodIntersection", e.ZodTuple = "ZodTuple", e.ZodRecord = "ZodRecord", e.ZodMap = "ZodMap", e.ZodSet = "ZodSet", e.ZodFunction = "ZodFunction", e.ZodLazy = "ZodLazy", e.ZodLiteral = "ZodLiteral", e.ZodEnum = "ZodEnum", e.ZodEffects = "ZodEffects", e.ZodNativeEnum = "ZodNativeEnum", e.ZodOptional = "ZodOptional", e.ZodNullable = "ZodNullable", e.ZodDefault = "ZodDefault", e.ZodCatch = "ZodCatch", e.ZodPromise = "ZodPromise", e.ZodBranded = "ZodBranded", e.ZodPipeline = "ZodPipeline", e.ZodReadonly = "ZodReadonly";
	})(x || (x = {}));
	const i = ve.create, d = Qe.create;
	dt.create;
	et.create;
	const v = tt.create;
	at.create;
	rt.create;
	const lt = Se.create;
	xe.create;
	st.create;
	const F = se.create;
	K.create;
	it.create;
	const g = ie.create, n = B.create;
	B.strictCreate;
	const he = Te.create, G = hl.create;
	$e.create;
	const ut = Y.create, me = ml.create;
	ot.create;
	ct.create;
	pl.create;
	ke.create;
	const T = Re.create, b = Ce.create;
	Ie.create;
	ue.create;
	z.create;
	H.create;
	X.create;
	z.createWithPreprocess;
	oa.create;
	const ca = n({
		id: i(),
		description: i()
	}), fl = n({
		browser: g(ca).optional(),
		tab: g(ca).optional()
	}), _l = b([
		"iab",
		"extension",
		"cdp",
		"mcpapps"
	]), da = n({
		family: i().trim().min(1).optional(),
		id: i(),
		name: i(),
		type: _l,
		profileName: i().optional(),
		metadata: n({
			extensionInstanceId: i().optional(),
			codexSessionId: i().optional()
		}).optional()
	}), ht = da.extend({
		apiSupportOverrides: me(v()).optional(),
		capabilities: fl
	});
	var bl = u({
		PayloadSchema: () => la,
		ResultSchema: () => wl,
		commandType: () => ua,
		create: () => ha
	});
	const la = n({}), wl = g(da), ua = "list_browsers";
	function ha(e = {}) {
		return new h(ua, la, e);
	}
	var gl = u({
		PayloadSchema: () => ma,
		ResultSchema: () => vl,
		commandType: () => pa,
		create: () => fa
	});
	const ma = n({ id: i() }), vl = ht, pa = "get_browser";
	function fa(e) {
		return new h(pa, ma, e);
	}
	var Sl = u({
		PayloadSchema: () => _a,
		ResultSchema: () => xl,
		commandType: () => ya,
		create: () => ba
	});
	const _a = n({}), xl = ht, ya = "get_default_browser";
	function ba(e = {}) {
		return new h(ya, _a, e);
	}
	var Tl = u({
		PayloadSchema: () => wa,
		ResultSchema: () => $l,
		commandType: () => ga,
		create: () => va
	});
	const wa = n({ name: i() }), $l = i(), ga = "get_documentation";
	function va(e) {
		return new h(ga, wa, e);
	}
	var kl = u({
		PayloadSchema: () => Sa,
		ResultSchema: () => Rl,
		commandType: () => xa,
		create: () => Ta
	});
	const Sa = n({ browser_id: i() }), Rl = i(), xa = "get_browser_documentation";
	function Ta(e) {
		return new h(xa, Sa, e);
	}
	var Cl = u({
		PayloadSchema: () => $a,
		ResultSchema: () => Il,
		commandType: () => ka,
		create: () => Ra
	});
	const $a = n({ url: i().url() }), Il = ht, ka = "get_browser_for_url";
	function Ra(e) {
		return new h(ka, $a, e);
	}
	var Pl = u({
		PayloadSchema: () => Aa,
		ResultSchema: () => El,
		WindowSelectionSchema: () => Pa,
		commandType: () => Oa,
		create: () => Na
	});
	const Ca = n({
		newWindow: T(!0),
		windowName: i().trim().min(1).max(80)
	}), Ia = n({ windowId: i().min(1) }), Pa = he([Ca.strict(), Ia.strict()]).optional(), Ea = { browser_id: i() }, Aa = G("newWindow", [Ca.extend({
		...Ea,
		windowId: lt()
	}), Ia.partial().extend({
		...Ea,
		newWindow: lt(),
		windowName: lt()
	})]), El = n({
		id: i(),
		windowId: i().optional()
	}), Oa = "create_tab";
	function Na(e) {
		return new h(Oa, Aa, e);
	}
	var Al = u({
		PayloadSchema: () => Ma,
		ResultSchema: () => Ol,
		commandType: () => Da,
		create: () => mt
	});
	const Ma = n({
		browser_id: i(),
		tab_id: i()
	}), Ol = n({
		id: i(),
		title: i().optional(),
		url: i().optional()
	}), Da = "get_tab";
	function mt(e) {
		return new h(Da, Ma, e);
	}
	var Nl = u({
		PayloadSchema: () => Ba,
		ResultSchema: () => Ml,
		commandType: () => ja,
		create: () => La
	});
	const Ba = n({
		browser_id: i(),
		tab_id: i()
	}), Ml = n({}), ja = "close_tab";
	function La(e) {
		return new h(ja, Ba, e);
	}
	var Dl = u({
		MarkTabStatusSchema: () => qa,
		PayloadSchema: () => Za,
		ResultSchema: () => Bl,
		commandType: () => Ua,
		create: () => Fa
	});
	const qa = b(["handoff", "deliverable"]), Za = n({
		browser_id: i(),
		tab_id: i(),
		status: qa
	}), Bl = n({}), Ua = "mark_tab";
	function Fa(e) {
		return new h(Ua, Za, e);
	}
	var jl = u({
		PayloadSchema: () => za,
		ReasonSchema: () => Wa,
		ResultSchema: () => Ll,
		commandType: () => Va,
		create: () => Ha
	});
	const Va = "tab_manual_handoff_request", Wa = b([
		"authentication",
		"captcha",
		"user_requested",
		"other"
	]), za = n({
		browser_id: i(),
		tab_id: i(),
		reason: Wa.optional()
	}), Ll = n({
		providerTabId: i().optional(),
		browserWindowId: i().min(1).optional(),
		handoffAtMs: d().int().positive().optional()
	});
	function Ha(e) {
		return new h(Va, za, e);
	}
	const pt = G("kind", [n({
		kind: T("ax"),
		snapshotId: i().min(1),
		elementIndex: d().int().nonnegative()
	}), n({
		kind: T("dom"),
		snapshotId: i().min(1),
		ref: i().min(1)
	})]), pe = n({
		evidence: b(["siwc_marker_detected", "chatgpt_button_detected"]),
		label: i().optional(),
		visibility: b(["rendered", "hidden"]),
		target: pt
	}), Oe = G("status", [
		n({
			status: T("possible_matches"),
			candidates: g(pe).nonempty()
		}),
		n({
			status: T("no_deterministic_matches"),
			candidates: ut([])
		}),
		n({
			status: T("unavailable"),
			reason: b(["page_changed", "observation_unavailable"])
		})
	]), Ga = n({ target: pt.optional() }), Ne = i().min(1).max(128).refine((e) => !/[^A-Za-z0-9_-]/.test(e)).optional(), ql = n({
		code: Ne,
		recovery: b([
			"retry",
			"restart_sign_in",
			"stop"
		]),
		message: i(),
		request_id: Ne,
		retryAtMs: d().int().nonnegative().safe().optional()
	});
	var Zl = u({
		PayloadSchema: () => Ka,
		ResultSchema: () => Ul,
		commandType: () => Ja,
		create: () => Ya
	});
	const Ja = "tab_siwc_authenticate", Ka = Ga.extend({
		browser_id: i(),
		tab_id: i()
	}), Ul = G("status", [
		n({
			status: T("initiated"),
			authOrigin: i().url()
		}),
		n({
			status: T("reauthentication_required"),
			message: i(),
			request_id: Ne
		}),
		n({ status: b([
			"unsupported",
			"no_actionable_button",
			"target_unavailable",
			"page_changed",
			"account_unavailable",
			"account_changed",
			"approval_declined",
			"approval_cancelled",
			"approval_failed",
			"cookie_failed",
			"click_failed"
		]) }),
		n({
			status: T("grant_failed"),
			error: ql.optional()
		}),
		n({
			status: T("multiple_actionable_buttons"),
			candidates: ut([pe, pe]).rest(pe)
		})
	]);
	function Ya(e) {
		return new h(Ja, Ka, e);
	}
	var Fl = u({
		PayloadSchema: () => Xa,
		ResultSchema: () => Vl,
		commandType: () => Qa,
		create: () => er
	});
	const Xa = n({
		browser_id: i(),
		tab_id: i()
	}), Vl = Oe, Qa = "tab_siwc_detect";
	function er(e) {
		return new h(Qa, Xa, e);
	}
	var Wl = u({
		PayloadSchema: () => ar,
		ResultSchema: () => zl,
		commandType: () => tr,
		create: () => rr
	});
	const tr = "tab_siwc_inspect_outcome", ar = n({
		browser_id: i(),
		tab_id: i()
	}), zl = G("status", [
		n({ status: b(["pending", "unknown"]) }),
		n({
			status: T("auth_page_ready"),
			tabId: i()
		}),
		n({
			status: T("auth_error"),
			tabId: i(),
			httpStatus: d().int().min(400).max(599),
			action: b([
				"restart_sign_in",
				"reauthenticate",
				"stop",
				"handoff"
			]),
			message: i().optional(),
			request_id: Ne,
			retryAtMs: d().int().nonnegative().safe().optional()
		})
	]);
	function rr(e) {
		return new h(tr, ar, e);
	}
	var Hl = u({
		PayloadSchema: () => sr,
		ResultSchema: () => Gl,
		commandType: () => ir,
		create: () => Jl
	});
	const sr = n({ browser_id: i() }), Gl = n({ display_truncate_max_chars: d().int().positive().optional() }), ir = "runtime_config";
	function Jl(e) {
		return new h(ir, sr, e);
	}
	var Kl = u({
		PayloadSchema: () => nr,
		ResultSchema: () => Yl,
		commandType: () => or,
		create: () => cr
	});
	const nr = n({
		browser_id: i(),
		name: i()
	}), Yl = n({}), or = "name_session";
	function cr(e) {
		return new h(or, nr, e);
	}
	var Xl = u({
		PayloadSchema: () => dr,
		ResultSchema: () => Ql,
		commandType: () => lr,
		create: () => ur
	});
	const dr = n({ browser_id: i() }), Ql = n({ id: i().optional() }), lr = "selected_tab";
	function ur(e) {
		return new h(lr, dr, e);
	}
	var eu = u({
		PayloadSchema: () => hr,
		ResultSchema: () => tu,
		commandType: () => mr,
		create: () => pr
	});
	const hr = n({ browser_id: i() }), tu = n({ tabs: g(n({
		id: i(),
		providerTabId: i().optional(),
		url: i().optional(),
		title: i().optional()
	})) }), mr = "list_tabs";
	function pr(e) {
		return new h(mr, hr, e);
	}
	var au = u({
		PayloadSchema: () => fr,
		ResultSchema: () => ru,
		commandType: () => _r,
		create: () => yr
	});
	const fr = n({ browser_id: i() }), ru = n({ windows: g(n({
		id: i(),
		name: i().optional(),
		tabs: g(n({
			id: i().optional(),
			title: i().optional(),
			url: i().optional(),
			active: v(),
			claimStatus: b([
				"unclaimed",
				"thisSession",
				"otherSession"
			]).optional()
		}))
	})) }), _r = "list_browser_windows";
	function yr(e) {
		return new h(_r, fr, e);
	}
	var su = u({
		ContentTypeSchema: () => br,
		PayloadSchema: () => wr,
		ResultSchema: () => iu,
		commandType: () => gr,
		create: () => vr
	});
	const br = b([
		"html",
		"text",
		"domSnapshot"
	]), wr = n({
		browser_id: i(),
		urls: g(i()),
		content_type: br,
		timeout_ms: d().int().positive().optional()
	}), iu = n({ results: g(n({
		url: i(),
		title: i().nullable(),
		content: i().nullable()
	})) }), gr = "tabs_content";
	function vr(e) {
		return new h(gr, wr, e);
	}
	const nu = n({
		readOnlyHint: v().optional(),
		untrustedContentHint: v().optional(),
		consequentialHint: v().optional()
	}), ou = n({
		name: i(),
		call_name: i(),
		registration_id: i(),
		title: i().optional(),
		description: i().optional(),
		input_schema: F(),
		annotations: nu.optional(),
		origin: i().optional(),
		pageUrl: i().optional()
	});
	var cu = u({
		PayloadSchema: () => Sr,
		ResultSchema: () => xr,
		commandType: () => Tr,
		create: () => $r
	});
	const Sr = n({
		browser_id: i(),
		tab_id: i()
	}), xr = n({ tools: g(ou) }), Tr = "webmcp_list_tools";
	function $r(e) {
		return new h(Tr, Sr, e);
	}
	var du = u({
		PayloadSchema: () => kr,
		ResultSchema: () => lu,
		commandType: () => Rr,
		create: () => Cr
	});
	const kr = n({
		browser_id: i(),
		tab_id: i(),
		tool_name: i(),
		tool_description: i().optional(),
		tool_origin: i().optional(),
		tool_title: i().optional(),
		registration_id: i(),
		input: F(),
		timeout_ms: d().int().positive().optional()
	}), lu = n({ result: F() }), Rr = "webmcp_invoke_tool";
	function Cr(e) {
		return new h(Rr, kr, e);
	}
	var uu = u({
		PayloadSchema: () => Ir,
		ResultSchema: () => hu,
		commandType: () => Pr,
		create: () => Er
	});
	const Ir = n({
		browser_id: i(),
		tab_id: i(),
		url: i(),
		prepare_accessibility: T(!0).optional()
	}), hu = n({}), Pr = "navigate_tab_url";
	function Er(e) {
		return new h(Pr, Ir, e);
	}
	var mu = u({
		PayloadSchema: () => Ar,
		ResultSchema: () => pu,
		commandType: () => Or,
		create: () => ft
	});
	const Ar = n({
		browser_id: i(),
		tab_id: i()
	}), pu = n({}), Or = "navigate_tab_back";
	function ft(e) {
		return new h(Or, Ar, e);
	}
	var fu = u({
		PayloadSchema: () => Nr,
		ResultSchema: () => _u,
		commandType: () => Mr,
		create: () => _t
	});
	const Nr = n({
		browser_id: i(),
		tab_id: i()
	}), _u = n({}), Mr = "navigate_tab_forward";
	function _t(e) {
		return new h(Mr, Nr, e);
	}
	var yu = u({
		PayloadSchema: () => Dr,
		ResultSchema: () => bu,
		commandType: () => Br,
		create: () => jr
	});
	const Dr = n({
		browser_id: i(),
		tab_id: i()
	}), bu = n({}), Br = "navigate_tab_reload";
	function jr(e) {
		return new h(Br, Dr, e);
	}
	var wu = u({
		PayloadSchema: () => Lr,
		ResultSchema: () => gu,
		commandType: () => qr,
		create: () => Zr
	});
	const Lr = n({
		browser_id: i(),
		tab_id: i()
	}), gu = n({
		id: i(),
		title: i().optional(),
		url: i().optional()
	}), qr = "browser_user_claim_tab";
	function Zr(e) {
		return new h(qr, Lr, e);
	}
	var vu = u({
		PayloadSchema: () => Ur,
		ResultSchema: () => Fr,
		commandType: () => Vr,
		create: () => Wr
	});
	const Ur = n({
		browser_id: i(),
		tab_id: i().optional()
	}), Fr = G("kind", [
		n({
			kind: T("library_file"),
			libraryFileId: i().min(1),
			fileId: i().min(1),
			fileName: i(),
			mimeType: i(),
			title: i(),
			url: i()
		}),
		n({
			kind: T("text"),
			text: i(),
			title: i(),
			truncated: v(),
			url: i()
		}),
		n({
			dataBase64: i(),
			fileName: i(),
			kind: T("document"),
			mimeType: i(),
			title: i(),
			url: i()
		})
	]), Vr = "browser_user_get_tab_context";
	function Wr(e) {
		return new h(Vr, Ur, e);
	}
	var Su = u({
		PayloadSchema: () => zr,
		ResultSchema: () => xu,
		commandType: () => Hr,
		create: () => Gr
	});
	const zr = n({ browser_id: i() }), xu = n({ tabs: g(n({
		id: i(),
		providerTabId: i().optional(),
		title: i().optional(),
		url: i().optional(),
		lastOpened: i().optional(),
		tabGroup: i().optional()
	})) }), Hr = "browser_user_open_tabs";
	function Gr(e) {
		return new h(Hr, zr, e);
	}
	var Tu = u({
		PayloadSchema: () => Jr,
		ResultSchema: () => $u,
		commandType: () => Kr,
		create: () => Yr
	});
	const Jr = n({
		browser_id: i(),
		queries: g(i()).min(1).optional(),
		limit: d().int().positive().optional(),
		from: i().optional(),
		to: i().optional()
	}), $u = n({ items: g(n({
		url: i(),
		title: i().optional(),
		dateVisited: i()
	})) }), Kr = "browser_user_history";
	function Yr(e) {
		return new h(Kr, Jr, e);
	}
	var ku = u({
		LogLevelSchema: () => Me,
		PayloadSchema: () => Xr,
		ResultSchema: () => Ru,
		commandType: () => Qr,
		create: () => es
	});
	const Me = b([
		"debug",
		"info",
		"log",
		"warn",
		"error"
	]), Xr = n({
		browser_id: i(),
		tab_id: i(),
		filter: i().optional(),
		levels: g(Me).optional(),
		limit: d().int().positive().optional()
	}), Ru = n({ logs: g(n({
		level: Me,
		message: i(),
		timestamp: i(),
		url: i().optional()
	})) }), Qr = "tab_dev_logs";
	function es(e) {
		return new h(Qr, Xr, e);
	}
	var Cu = u({
		JsDialogTypeSchema: () => ts,
		PayloadSchema: () => rs,
		ResultDialogSchema: () => as,
		ResultSchema: () => Iu,
		commandType: () => ss,
		create: () => is
	});
	const ts = b([
		"alert",
		"beforeunload",
		"confirm",
		"prompt"
	]), as = n({
		id: i(),
		type: ts
	}), rs = n({
		browser_id: i(),
		tab_id: i()
	}), Iu = n({ dialog: as.nullable() }), ss = "tab_get_js_dialog";
	function is(e) {
		return new h(ss, rs, e);
	}
	var Pu = u({
		PayloadSchema: () => ns,
		ResultSchema: () => Eu,
		commandType: () => os,
		create: () => De
	});
	const ns = n({
		action: b(["accept", "dismiss"]),
		browser_id: i(),
		dialog_id: i(),
		prompt_text: i().optional(),
		tab_id: i()
	}), Eu = n({}), os = "tab_handle_js_dialog";
	function De(e) {
		return new h(os, ns, e);
	}
	var Au = u({
		PayloadSchema: () => cs,
		ResultSchema: () => Ou,
		commandType: () => ds,
		create: () => ls
	});
	const cs = n({
		browser_id: i(),
		tab_id: i()
	}), Ou = n({ path: i() }), ds = "tab_content_export";
	function ls(e) {
		return new h(ds, cs, e);
	}
	var Nu = u({
		GSuiteExportTypeSchema: () => us,
		PayloadSchema: () => hs,
		ResultSchema: () => Mu,
		commandType: () => ms,
		create: () => ps
	});
	const us = b([
		"pdf",
		"md",
		"xlsx",
		"csv",
		"docx",
		"pptx"
	]), hs = n({
		browser_id: i(),
		tab_id: i(),
		format: us
	}), Mu = n({ path: i() }), ms = "tab_content_export_gsuite";
	function ps(e) {
		return new h(ms, hs, e);
	}
	var Du = u({
		PayloadSchema: () => fs,
		ResultSchema: () => Bu,
		commandType: () => _s,
		create: () => ys
	});
	const fs = n({
		browser_id: i(),
		tab_id: i()
	}), Bu = he([
		n({ path: i() }),
		n({ status: T("ad_playing") }),
		n({
			status: T("login_required"),
			message: i()
		})
	]), _s = "tab_content_export_youtube_transcript";
	function ys(e) {
		return new h(_s, fs, e);
	}
	var ju = u({
		PayloadSchema: () => bs,
		ResultSchema: () => Lu,
		commandType: () => ws,
		create: () => gs
	});
	const bs = n({
		browser_id: i(),
		tab_id: i()
	}), Lu = n({ text: i() }), ws = "tab_clipboard_read_text";
	function gs(e) {
		return new h(ws, bs, e);
	}
	var qu = u({
		PayloadSchema: () => vs,
		ResultSchema: () => Zu,
		commandType: () => Ss,
		create: () => xs
	});
	const vs = n({
		browser_id: i(),
		tab_id: i(),
		text: i()
	}), Zu = n({}), Ss = "tab_clipboard_write_text";
	function xs(e) {
		return new h(Ss, vs, e);
	}
	var Uu = u({
		PayloadSchema: () => Ts,
		ResultSchema: () => Wu,
		commandType: () => $s,
		create: () => ks
	});
	const Vu = n({
		entries: g(n({
			mime_type: i(),
			text: i().optional(),
			base64: i().optional()
		}).superRefine((e, t) => {
			e.text !== void 0 == (e.base64 !== void 0) && t.addIssue({
				code: m.custom,
				message: "Clipboard entries must set exactly one of text or base64"
			});
		})),
		presentation_style: b([
			"unspecified",
			"inline",
			"attachment"
		]).optional()
	}), Ts = n({
		browser_id: i(),
		tab_id: i()
	}), Wu = n({ items: g(Vu) }), $s = "tab_clipboard_read";
	function ks(e) {
		return new h($s, Ts, e);
	}
	var zu = u({
		PayloadSchema: () => Rs,
		ResultSchema: () => Ju,
		commandType: () => Cs,
		create: () => Is
	});
	const Gu = n({
		entries: g(n({
			mime_type: i(),
			text: i().optional(),
			base64: i().optional()
		}).superRefine((e, t) => {
			e.text !== void 0 == (e.base64 !== void 0) && t.addIssue({
				code: m.custom,
				message: "Clipboard entries must set exactly one of text or base64"
			});
		})),
		presentation_style: b([
			"unspecified",
			"inline",
			"attachment"
		]).optional()
	}), Rs = n({
		browser_id: i(),
		tab_id: i(),
		items: g(Gu)
	}), Ju = n({}), Cs = "tab_clipboard_write";
	function Is(e) {
		return new h(Cs, Rs, e);
	}
	var Ku = u({
		PayloadSchema: () => Ps,
		ResultSchema: () => Yu,
		commandType: () => Es,
		create: () => As
	});
	const Ps = n({
		browser_id: i(),
		tab_id: i(),
		fullPage: v().optional(),
		cropX: d().optional(),
		cropY: d().optional(),
		cropWidth: d().optional(),
		cropHeight: d().optional()
	}), Yu = n({ data: i() }), Es = "tab_screenshot";
	function As(e) {
		return new h(Es, Ps, e);
	}
	var Xu = u({
		PayloadSchema: () => Os,
		ResultSchema: () => Qu,
		commandType: () => Ns,
		create: () => Ms
	});
	const Os = n({
		browser_id: i(),
		tab_id: i(),
		content: b([
			"axState",
			"screenshot",
			"axStateAndScreenshot"
		]),
		disable_diffing: v().optional()
	}), Qu = n({
		state: i().optional(),
		data: i().optional(),
		screenshot_unavailable: i().optional(),
		snapshotId: i().optional(),
		siwc: Oe.optional()
	}), Ns = "tab_ax_get_state";
	function Ms(e) {
		return new h(Ns, Os, e);
	}
	var eh = u({
		ActionSchema: () => Bs,
		PayloadSchema: () => js,
		ResultSchema: () => th,
		commandType: () => Ls,
		create: () => qs
	});
	const yt = ut([d(), d()]), Q = d().int().nonnegative(), Ds = he([Q, yt]), Bs = G("kind", [
		n({
			kind: T("paste"),
			element_index: Q.nullable(),
			text: i(),
			format: b([
				"text",
				"md",
				"html"
			]).optional()
		}),
		n({
			kind: T("click"),
			target: Ds,
			mouse_button: b([
				"left",
				"right",
				"middle",
				"l",
				"r",
				"m"
			]).optional(),
			click_count: d().int().positive().optional(),
			key: i().optional(),
			duration: d().finite().min(0).max(30).optional()
		}),
		n({
			kind: T("drag"),
			from: yt,
			to: yt
		}),
		n({
			kind: T("perform_secondary_action"),
			element_index: Q,
			action: i()
		}),
		n({
			kind: T("press_key"),
			element_index: Q.nullable(),
			key: i(),
			duration: d().finite().min(0).max(30).optional()
		}),
		n({
			kind: T("scroll"),
			target: Ds,
			direction: b([
				"up",
				"down",
				"left",
				"right",
				"u",
				"d",
				"l",
				"r"
			]),
			pages: d().optional()
		}),
		n({
			kind: T("select_text"),
			element_index: Q,
			text: i(),
			prefix: i().optional(),
			suffix: i().optional(),
			selection_type: b([
				"text",
				"cursor_before",
				"cursor_after"
			]).optional()
		}),
		n({
			kind: T("set_value"),
			element_index: Q,
			value: i()
		}),
		n({
			kind: T("type_text"),
			element_index: Q.nullable(),
			text: i()
		})
	]), js = n({
		browser_id: i(),
		tab_id: i(),
		action: Bs
	}), th = n({}), Ls = "tab_ax_action";
	function qs(e) {
		return new h(Ls, js, e);
	}
	var ah = u({
		PayloadSchema: () => Zs,
		ResultSchema: () => rh,
		commandType: () => Us,
		create: () => Be
	});
	const Zs = n({
		browser_id: i(),
		selector: i().optional(),
		selector_mode: T("all").optional(),
		tab_id: i(),
		script: i(),
		timeout_ms: d().int().positive().optional()
	}), rh = n({ value: F().optional() }), Us = "playwright_evaluate";
	function Be(e) {
		return new h(Us, Zs, e);
	}
	var sh = u({
		PayloadSchema: () => Fs,
		ResultSchema: () => ih,
		commandType: () => Vs,
		create: () => Ws
	});
	const Fs = n({
		browser_id: i(),
		tab_id: i(),
		x: d(),
		y: d(),
		button: d().optional(),
		keys: g(i()).optional()
	}), ih = n({}), Vs = "cua_click";
	function Ws(e) {
		return new h(Vs, Fs, e);
	}
	var nh = u({
		PayloadSchema: () => zs,
		ResultSchema: () => oh,
		commandType: () => Hs,
		create: () => Gs
	});
	const zs = n({
		browser_id: i(),
		tab_id: i(),
		x: d(),
		y: d(),
		timeout_ms: d().int().positive().optional()
	}), oh = n({}), Hs = "cua_download_media";
	function Gs(e) {
		return new h(Hs, zs, e);
	}
	var ch = u({
		PayloadSchema: () => Js,
		ResultSchema: () => dh,
		commandType: () => Ks,
		create: () => Ys
	});
	const Js = n({
		browser_id: i(),
		tab_id: i(),
		x: d(),
		y: d(),
		keys: g(i()).optional()
	}), dh = n({}), Ks = "cua_double_click";
	function Ys(e) {
		return new h(Ks, Js, e);
	}
	var lh = u({
		PayloadSchema: () => bt,
		ResultSchema: () => uh,
		commandType: () => Xs,
		create: () => Qs
	});
	const bt = n({
		browser_id: i(),
		tab_id: i(),
		keys: g(i()),
		duration: d().finite().min(0).max(30).optional()
	}), uh = n({}), Xs = "cua_keypress";
	function Qs(e) {
		return new h(Xs, bt, e);
	}
	var hh = u({
		PayloadSchema: () => ei,
		ResultSchema: () => mh,
		commandType: () => ti,
		create: () => ai
	});
	const ei = n({
		browser_id: i(),
		tab_id: i(),
		path: g(n({
			x: d(),
			y: d()
		})),
		keys: g(i()).optional()
	}), mh = n({}), ti = "cua_drag";
	function ai(e) {
		return new h(ti, ei, e);
	}
	var ph = u({
		PayloadSchema: () => ri,
		ResultSchema: () => fh,
		commandType: () => si,
		create: () => ii
	});
	const ri = n({
		browser_id: i(),
		tab_id: i(),
		x: d(),
		y: d(),
		keys: g(i()).optional()
	}), fh = n({}), si = "cua_move";
	function ii(e) {
		return new h(si, ri, e);
	}
	var _h = u({
		PayloadSchema: () => ni,
		ResultSchema: () => yh,
		commandType: () => oi,
		create: () => ci
	});
	const ni = n({
		browser_id: i(),
		tab_id: i(),
		x: d(),
		y: d(),
		scroll_x: d(),
		scroll_y: d(),
		keys: g(i()).optional()
	}), yh = n({}), oi = "cua_scroll";
	function ci(e) {
		return new h(oi, ni, e);
	}
	var bh = u({
		PayloadSchema: () => di,
		ResultSchema: () => wh,
		commandType: () => li,
		create: () => ui
	});
	const di = n({
		browser_id: i(),
		tab_id: i(),
		text: i()
	}), wh = n({}), li = "cua_type";
	function ui(e) {
		return new h(li, di, e);
	}
	const oe = i({
		required_error: "node_id is required",
		invalid_type_error: "node_id must be a string"
	}).min(1, "node_id must not be empty");
	var gh = u({
		DomNodeIdSchema: () => oe,
		PayloadSchema: () => hi,
		ResultSchema: () => vh,
		commandType: () => mi,
		create: () => pi
	});
	const hi = n({
		browser_id: i(),
		tab_id: i(),
		node_id: oe
	}), vh = n({}), mi = "dom_cua_click";
	function pi(e) {
		return new h(mi, hi, e);
	}
	var Sh = u({
		PayloadSchema: () => fi,
		ResultSchema: () => xh,
		commandType: () => _i,
		create: () => yi
	});
	const fi = n({
		browser_id: i(),
		tab_id: i(),
		node_id: oe,
		timeout_ms: d().int().positive().optional()
	}), xh = n({}), _i = "dom_cua_download_media";
	function yi(e) {
		return new h(_i, fi, e);
	}
	var Th = u({
		PayloadSchema: () => bi,
		ResultSchema: () => $h,
		commandType: () => wi,
		create: () => gi
	});
	const bi = n({
		browser_id: i(),
		tab_id: i(),
		node_id: oe
	}), $h = n({}), wi = "dom_cua_double_click";
	function gi(e) {
		return new h(wi, bi, e);
	}
	var kh = u({
		PayloadSchema: () => vi,
		ResultSchema: () => Rh,
		commandType: () => Si,
		create: () => xi
	});
	const vi = n({
		browser_id: i(),
		tab_id: i()
	}), Rh = F(), Si = "dom_cua_get_visible_dom";
	function xi(e) {
		return new h(Si, vi, e);
	}
	var Ch = u({
		PayloadSchema: () => Ti,
		ResultSchema: () => Ih,
		commandType: () => $i,
		create: () => ki
	});
	const Ti = n({
		browser_id: i(),
		tab_id: i(),
		keys: g(i())
	}), Ih = n({}), $i = "dom_cua_keypress";
	function ki(e) {
		return new h($i, Ti, e);
	}
	var Ph = u({
		PayloadSchema: () => Ri,
		ResultSchema: () => Eh,
		commandType: () => Ci,
		create: () => Ii
	});
	const Ri = n({
		browser_id: i(),
		tab_id: i(),
		scroll_x: d(),
		scroll_y: d(),
		node_id: oe.optional()
	}), Eh = n({}), Ci = "dom_cua_scroll";
	function Ii(e) {
		return new h(Ci, Ri, e);
	}
	var Ah = u({
		PayloadSchema: () => Pi,
		ResultSchema: () => Oh,
		commandType: () => Ei,
		create: () => Ai
	});
	const Pi = n({
		browser_id: i(),
		tab_id: i(),
		text: i()
	}), Oh = n({}), Ei = "dom_cua_type";
	function Ai(e) {
		return new h(Ei, Pi, e);
	}
	var Nh = u({
		PayloadSchema: () => Oi,
		ResultSchema: () => Mh,
		commandType: () => Ni,
		create: () => Mi
	});
	const Oi = n({
		browser_id: i(),
		tab_id: i(),
		selector: i(),
		modifiers: g(b([
			"Alt",
			"Control",
			"ControlOrMeta",
			"Meta",
			"Shift"
		])).optional(),
		button: b([
			"left",
			"right",
			"middle"
		]).optional(),
		force: v().optional(),
		timeout_ms: d().int().positive().optional()
	}), Mh = n({}), Ni = "playwright_locator_click";
	function Mi(e) {
		return new h(Ni, Oi, e);
	}
	var Dh = u({
		PayloadSchema: () => Di,
		ResultSchema: () => Bh,
		commandType: () => Bi,
		create: () => ji
	});
	const Di = n({
		browser_id: i(),
		tab_id: i(),
		selector: i(),
		modifiers: g(b([
			"Alt",
			"Control",
			"ControlOrMeta",
			"Meta",
			"Shift"
		])).optional(),
		button: b([
			"left",
			"right",
			"middle"
		]).optional(),
		force: v().optional(),
		timeout_ms: d().int().positive().optional()
	}), Bh = n({}), Bi = "playwright_locator_dblclick";
	function ji(e) {
		return new h(Bi, Di, e);
	}
	var jh = u({
		PayloadSchema: () => Li,
		ResultSchema: () => Lh,
		commandType: () => qi,
		create: () => Zi
	});
	const Li = n({
		browser_id: i(),
		tab_id: i(),
		selector: i(),
		timeout_ms: d().int().positive().optional()
	}), Lh = n({ path: i() }), qi = "playwright_locator_download_media";
	function Zi(e) {
		return new h(qi, Li, e);
	}
	var qh = u({
		PayloadSchema: () => Ui,
		ResultSchema: () => Zh,
		commandType: () => Fi,
		create: () => wt
	});
	const Ui = n({
		browser_id: i(),
		tab_id: i(),
		selector: i(),
		value: i(),
		replace: v(),
		timeout_ms: d().int().positive().optional()
	}), Zh = n({}), Fi = "playwright_locator_fill";
	function wt(e) {
		return new h(Fi, Ui, e);
	}
	var Uh = u({
		PayloadSchema: () => Vi,
		ResultSchema: () => Fh,
		commandType: () => Wi,
		create: () => zi
	});
	const Vi = n({
		browser_id: i(),
		tab_id: i(),
		selector: i(),
		value: i(),
		timeout_ms: d().int().positive().optional()
	}), Fh = n({}), Wi = "playwright_locator_press";
	function zi(e) {
		return new h(Wi, Vi, e);
	}
	var Vh = u({
		PayloadSchema: () => Hi,
		ResultSchema: () => Wh,
		commandType: () => Gi,
		create: () => Ji
	});
	const Hi = n({
		browser_id: i(),
		tab_id: i(),
		selector: i(),
		value: i(),
		timeout_ms: d().int().positive().optional()
	}), Wh = n({}), Gi = "playwright_locator_press_sequentially";
	function Ji(e) {
		return new h(Gi, Hi, e);
	}
	var zh = u({
		PayloadSchema: () => Ki,
		ResultSchema: () => Hh,
		commandType: () => Yi,
		create: () => Xi
	});
	const Ki = n({
		browser_id: i(),
		tab_id: i(),
		selector: i(),
		state: b([
			"attached",
			"detached",
			"visible",
			"hidden"
		]),
		timeout_ms: d().int().positive().optional()
	}), Hh = n({}), Yi = "playwright_locator_wait_for";
	function Xi(e) {
		return new h(Yi, Ki, e);
	}
	var Gh = u({
		PayloadSchema: () => Qi,
		ResultSchema: () => Jh,
		commandType: () => en,
		create: () => gt
	});
	const Qi = n({
		browser_id: i(),
		tab_id: i(),
		selector: i(),
		include_diagnostics: v().optional(),
		timeout_ms: d().int().positive().optional()
	}), Jh = n({
		count: d().int(),
		diagnostics: n({
			visibleCount: d().int(),
			matches: g(n({
				tag: i(),
				role: i().nullable(),
				type: i().nullable(),
				ariaLabel: i().nullable(),
				text: i(),
				visible: v(),
				disabled: v()
			}))
		}).optional()
	}), en = "playwright_locator_count";
	function gt(e) {
		return new h(en, Qi, e);
	}
	var Kh = u({
		PayloadSchema: () => an,
		ResultSchema: () => Yh,
		SelectOptionSchema: () => tn,
		commandType: () => rn,
		create: () => sn
	});
	const tn = n({
		value: i().optional(),
		label: i().optional(),
		index: d().int().nonnegative().optional()
	}).superRefine((e, t) => {
		e.value === void 0 && e.label === void 0 && e.index === void 0 && t.addIssue({
			code: m.custom,
			message: "Select option requires value, label, or index"
		});
	}), an = n({
		browser_id: i(),
		tab_id: i(),
		selector: i(),
		selections: g(tn).min(1),
		timeout_ms: d().int().positive().optional()
	}), Yh = n({}), rn = "playwright_locator_select_option";
	function sn(e) {
		return new h(rn, an, e);
	}
	var Xh = u({
		PayloadSchema: () => nn,
		ResultSchema: () => Qh,
		commandType: () => on,
		create: () => cn
	});
	const nn = n({
		browser_id: i(),
		tab_id: i(),
		selector: i(),
		checked: v(),
		force: v().optional(),
		timeout_ms: d().int().positive().optional()
	}), Qh = n({}), on = "playwright_locator_set_checked";
	function cn(e) {
		return new h(on, nn, e);
	}
	var em = u({
		PayloadSchema: () => dn,
		ResultSchema: () => tm,
		commandType: () => ln,
		create: () => un
	});
	const dn = n({
		browser_id: i(),
		tab_id: i(),
		selector: i()
	}), tm = n({ value: v() }), ln = "playwright_locator_is_visible";
	function un(e) {
		return new h(ln, dn, e);
	}
	var am = u({
		PayloadSchema: () => hn,
		ResultSchema: () => rm,
		commandType: () => mn,
		create: () => pn
	});
	const hn = n({
		browser_id: i(),
		tab_id: i(),
		selector: i()
	}), rm = n({ value: v() }), mn = "playwright_locator_is_enabled";
	function pn(e) {
		return new h(mn, hn, e);
	}
	var sm = u({
		PayloadSchema: () => fn,
		ResultSchema: () => im,
		commandType: () => _n,
		create: () => yn
	});
	const fn = n({
		browser_id: i(),
		tab_id: i(),
		selector: i(),
		timeout_ms: d().int().positive().optional()
	}), im = n({ values: g(i()) }), _n = "playwright_locator_all_text_contents";
	function yn(e) {
		return new h(_n, fn, e);
	}
	var nm = u({
		PayloadSchema: () => bn,
		ResultSchema: () => om,
		commandType: () => wn,
		create: () => gn
	});
	const bn = n({
		browser_id: i(),
		tab_id: i(),
		selector: i(),
		timeout_ms: d().int().positive().optional()
	}), om = n({ value: i().nullable() }), wn = "playwright_locator_text_content";
	function gn(e) {
		return new h(wn, bn, e);
	}
	var cm = u({
		PayloadSchema: () => vn,
		ResultSchema: () => dm,
		commandType: () => Sn,
		create: () => xn
	});
	const vn = n({
		browser_id: i(),
		tab_id: i(),
		selector: i(),
		timeout_ms: d().int().positive().optional()
	}), dm = n({ value: i() }), Sn = "playwright_locator_inner_text";
	function xn(e) {
		return new h(Sn, vn, e);
	}
	var lm = u({
		PayloadSchema: () => Tn,
		ResultSchema: () => um,
		commandType: () => $n,
		create: () => kn
	});
	const Tn = n({
		browser_id: i(),
		tab_id: i(),
		selector: i(),
		name: i(),
		timeout_ms: d().int().positive().optional()
	}), um = n({ value: i().nullable() }), $n = "playwright_locator_get_attribute";
	function kn(e) {
		return new h($n, Tn, e);
	}
	var hm = u({
		PayloadSchema: () => Rn,
		ResultSchema: () => pm,
		commandType: () => Cn,
		create: () => In
	});
	const Rn = n({
		browser_id: i(),
		tab_id: i(),
		selector: i(),
		relative_selector: i().optional(),
		timeout_ms: d().int().positive().optional()
	}), pm = n({ values: g(n({
		attributes: me(i()),
		inner_text: i(),
		text_content: i().nullable()
	}).nullable()) }), Cn = "playwright_locator_read_all";
	function In(e) {
		return new h(Cn, Rn, e);
	}
	var fm = u({
		PayloadSchema: () => Pn,
		ResultSchema: () => ym,
		commandType: () => En,
		create: () => An
	});
	const _m = b([
		"load",
		"domcontentloaded",
		"networkidle",
		"commit"
	]), Pn = n({
		browser_id: i(),
		tab_id: i(),
		url: i(),
		wait_until: _m.optional(),
		timeout_ms: d().int().positive().optional()
	}), ym = n({ url: i().optional() }), En = "playwright_wait_for_url";
	function An(e) {
		return new h(En, Pn, e);
	}
	var bm = u({
		LoadStateSchema: () => On,
		PayloadSchema: () => Nn,
		ResultSchema: () => wm,
		commandType: () => Mn,
		create: () => Dn
	});
	const On = b([
		"load",
		"domcontentloaded",
		"networkidle"
	]), Nn = n({
		browser_id: i(),
		tab_id: i(),
		state: On.optional(),
		timeout_ms: d().int().positive().optional()
	}), wm = n({}), Mn = "playwright_wait_for_load_state";
	function Dn(e) {
		return new h(Mn, Nn, e);
	}
	var gm = u({
		PayloadSchema: () => Bn,
		ResultSchema: () => vm,
		commandType: () => jn,
		create: () => Ln
	});
	const Bn = n({
		browser_id: i(),
		tab_id: i(),
		timeout_ms: d().int().nonnegative()
	}), vm = n({}), jn = "playwright_wait_for_timeout";
	function Ln(e) {
		return new h(jn, Bn, e);
	}
	var Sm = u({
		PayloadSchema: () => qn,
		ResultSchema: () => xm,
		commandType: () => Zn,
		create: () => Un
	});
	const qn = n({
		browser_id: i(),
		tab_id: i()
	}), xm = n({
		dom_snapshot: i(),
		snapshotId: i().optional(),
		siwc: Oe.optional()
	}), Zn = "playwright_dom_snapshot";
	function Un(e) {
		return new h(Zn, qn, e);
	}
	var Tm = u({
		PayloadSchema: () => Fn,
		ResultSchema: () => Cm,
		commandType: () => Vn,
		create: () => Wn
	});
	const $m = n({
		x: d(),
		y: d(),
		width: d(),
		height: d()
	}), km = n({
		primary: i().nullable().optional(),
		candidates: g(i()),
		frameSelectors: g(i()).optional()
	}), Rm = n({
		nodeId: d().int().positive().nullable().optional(),
		tagName: i(),
		role: i().nullable().optional(),
		visibleText: i().nullable().optional(),
		ariaName: i().nullable().optional(),
		testId: i().nullable().optional(),
		boundingBox: $m.nullable().optional(),
		preview: i(),
		selector: km
	}), Fn = n({
		browser_id: i(),
		tab_id: i(),
		x: d(),
		y: d(),
		include_non_interactable: v().optional()
	}), Cm = g(Rm), Vn = "playwright_element_info";
	function Wn(e) {
		return new h(Vn, Fn, e);
	}
	var Im = u({
		PayloadSchema: () => zn,
		ResultSchema: () => Pm,
		commandType: () => Hn,
		create: () => Gn
	});
	const zn = n({
		browser_id: i(),
		tab_id: i(),
		x: d(),
		y: d(),
		include_non_interactable: v().optional()
	}), Pm = n({ data: i() }), Hn = "playwright_element_screenshot";
	function Gn(e) {
		return new h(Hn, zn, e);
	}
	var Em = u({
		PayloadSchema: () => Jn,
		ResultSchema: () => Am,
		commandType: () => Kn,
		create: () => Yn
	});
	const Jn = n({
		browser_id: i(),
		tab_id: i(),
		timeout_ms: d().int().positive().optional()
	}), Am = n({ download_id: i() }), Kn = "playwright_wait_for_download";
	function Yn(e) {
		return new h(Kn, Jn, e);
	}
	var Om = u({
		PayloadSchema: () => Xn,
		ResultSchema: () => Nm,
		commandType: () => Qn,
		create: () => eo
	});
	const Xn = n({
		browser_id: i(),
		tab_id: i(),
		download_id: i(),
		timeout_ms: d().int().positive().optional()
	}), Nm = n({ path: i().nullable() }), Qn = "playwright_download_path";
	function eo(e) {
		return new h(Qn, Xn, e);
	}
	var Mm = u({
		PayloadSchema: () => to,
		ResultSchema: () => Dm,
		commandType: () => ao,
		create: () => ro
	});
	const to = n({
		browser_id: i(),
		tab_id: i(),
		timeout_ms: d().int().positive().optional()
	}), Dm = n({
		file_chooser_id: i(),
		is_multiple: v()
	}), ao = "playwright_wait_for_file_chooser";
	function ro(e) {
		return new h(ao, to, e);
	}
	var Bm = u({
		PayloadSchema: () => so,
		ResultSchema: () => jm,
		commandType: () => io,
		create: () => no
	});
	const so = n({
		browser_id: i(),
		tab_id: i(),
		file_chooser_id: i(),
		files: g(i()),
		timeout_ms: d().int().positive().optional()
	}), jm = n({}), io = "playwright_file_chooser_set_files";
	function no(e) {
		return new h(io, so, e);
	}
	var Lm = u({
		AtlasCommand: () => h,
		BrowserUserClaimTab: () => wu,
		BrowserUserGetTabContext: () => vu,
		BrowserUserHistory: () => Tu,
		BrowserUserOpenTabs: () => Su,
		CloseTab: () => Nl,
		CreateTab: () => Pl,
		CuaClick: () => sh,
		CuaDoubleClick: () => ch,
		CuaDownloadMedia: () => nh,
		CuaDrag: () => hh,
		CuaKeypress: () => lh,
		CuaMove: () => ph,
		CuaScroll: () => _h,
		CuaType: () => bh,
		DomCuaClick: () => gh,
		DomCuaDoubleClick: () => Th,
		DomCuaDownloadMedia: () => Sh,
		DomCuaGetVisibleDom: () => kh,
		DomCuaKeypress: () => Ch,
		DomCuaScroll: () => Ph,
		DomCuaType: () => Ah,
		GetBrowser: () => gl,
		GetBrowserDocumentation: () => kl,
		GetBrowserForUrl: () => Cl,
		GetDefaultBrowser: () => Sl,
		GetDocumentation: () => Tl,
		GetTab: () => Al,
		ListBrowserWindows: () => au,
		ListBrowsers: () => bl,
		ListTabs: () => eu,
		ManualHandoff: () => jl,
		MarkTab: () => Dl,
		NameSession: () => Kl,
		NavigateTab: () => uu,
		NavigateTabBack: () => mu,
		NavigateTabForward: () => fu,
		NavigateTabReload: () => yu,
		PlaywrightDomSnapshot: () => Sm,
		PlaywrightDownloadPath: () => Om,
		PlaywrightElementInfo: () => Tm,
		PlaywrightElementScreenshot: () => Im,
		PlaywrightEvaluate: () => ah,
		PlaywrightFileChooserSetFiles: () => Bm,
		PlaywrightLocatorAllTextContents: () => sm,
		PlaywrightLocatorClick: () => Nh,
		PlaywrightLocatorCount: () => Gh,
		PlaywrightLocatorDblclick: () => Dh,
		PlaywrightLocatorDownloadMedia: () => jh,
		PlaywrightLocatorFill: () => qh,
		PlaywrightLocatorGetAttribute: () => lm,
		PlaywrightLocatorInnerText: () => cm,
		PlaywrightLocatorIsEnabled: () => am,
		PlaywrightLocatorIsVisible: () => em,
		PlaywrightLocatorPress: () => Uh,
		PlaywrightLocatorPressSequentially: () => Vh,
		PlaywrightLocatorReadAll: () => hm,
		PlaywrightLocatorSelectOption: () => Kh,
		PlaywrightLocatorSetChecked: () => Xh,
		PlaywrightLocatorTextContent: () => nm,
		PlaywrightLocatorWaitFor: () => zh,
		PlaywrightWaitForDownload: () => Em,
		PlaywrightWaitForFileChooser: () => Mm,
		PlaywrightWaitForLoadState: () => bm,
		PlaywrightWaitForTimeout: () => gm,
		PlaywrightWaitForURL: () => fm,
		RuntimeConfig: () => Hl,
		SelectedTab: () => Xl,
		SiwcAuthenticate: () => Zl,
		SiwcDetect: () => Fl,
		SiwcInspectOutcome: () => Wl,
		TabAxAction: () => eh,
		TabAxGetState: () => Xu,
		TabClipboardRead: () => Uu,
		TabClipboardReadText: () => ju,
		TabClipboardWrite: () => zu,
		TabClipboardWriteText: () => qu,
		TabContentExport: () => Au,
		TabContentExportGSuite: () => Nu,
		TabContentExportYouTubeTranscript: () => Du,
		TabDevLogs: () => ku,
		TabGetJsDialog: () => Cu,
		TabHandleJsDialog: () => Pu,
		TabScreenshot: () => Ku,
		TabsContent: () => su,
		WebMcpInvokeTool: () => du,
		WebMcpListTools: () => cu
	}), oo = class {
		#e;
		#t;
		#a;
		constructor({ createBrowser: e, onBrowserUsed: t, transport: a }) {
			this.#e = e, this.#t = t, this.#a = a;
		}
		async list() {
			return await this.#a.send({ command: ha() });
		}
		async get(e) {
			if (!e) throw new Error("browsers.get requires a browser id");
			const t = await this.#a.send({ command: fa({ id: e }) });
			return this.#r(t);
		}
		async getDefault() {
			const e = await this.#a.send({ command: ba() });
			return this.#r(e);
		}
		async getForUrl(e) {
			const t = await this.#a.send({ command: Ra({ url: e }) });
			return this.#r(t);
		}
		#r(e) {
			return this.#t?.(e), this.#e({
				browserInfo: e,
				onBrowserUsed: () => this.#t?.(e),
				transport: this.#a
			});
		}
	}, vt = class {
		#e;
		constructor(e) {
			this.#e = e;
		}
		async get(e) {
			return await this.#e.send({ command: va({ name: e }) });
		}
	}, co = class {
		constructor({ createBrowser: e, onBrowserUsed: t, transport: a }) {
			if (!a) throw new Error("Agent requires a transport instance");
			this.documentation = new vt(a), this.browsers = new oo({
				createBrowser: e,
				onBrowserUsed: t,
				transport: a
			});
		}
	}, lo = class {
		#e;
		#t;
		#a;
		#r;
		constructor({ browserId: e, createTab: t, supportsWindowSelection: a = !1, transport: r }) {
			this.#e = e, this.#t = t, this.#a = a, this.#r = r;
		}
		async new(e) {
			if (e !== void 0 && !this.#a) throw new Error("This browser does not support window selection.");
			const t = Pa.parse(e), a = await this.#r.send({ command: Na({
				browser_id: this.#e,
				...t
			}) });
			return this.#t(a);
		}
		async selected() {
			const e = await this.#r.send({ command: ur({ browser_id: this.#e }) });
			if (e.id) return this.#t(e);
		}
		async list() {
			return (await this.#r.send({ command: pr({ browser_id: this.#e }) })).tabs;
		}
		async content(e) {
			const t = vr({
				browser_id: this.#e,
				urls: e.urls,
				content_type: e.contentType,
				...e.timeoutMs === void 0 ? {} : { timeout_ms: e.timeoutMs }
			});
			return t.parse(), e.urls.length === 0 ? [] : (await this.#r.send({ command: t })).results;
		}
		async get(e) {
			if (!e) throw new Error("tabs.get requires a tab id");
			const t = await this.#r.send({ command: mt({
				browser_id: this.#e,
				tab_id: e
			}) });
			return this.#t(t);
		}
	};
	const qm = () => \`req-\${Date.now().toString(16)}-\${Math.random().toString(16).slice(2)}\`, je = (e) => {
		const t = atob(e), a = new Uint8Array(t.length);
		for (let r = 0; r < t.length; r += 1) a[r] = t.charCodeAt(r);
		return a;
	};
	var uo = class {
		#e;
		#t;
		#a;
		constructor({ browserId: e, createTab: t, transport: a }) {
			this.#e = e, this.#t = t, this.#a = a;
		}
		async openTabs() {
			return (await this.#a.send({ command: Gr({ browser_id: this.#e }) })).tabs;
		}
		async getTabContext(e) {
			const t = await this.#a.send({ command: Wr({
				browser_id: this.#e,
				tab_id: e === void 0 ? void 0 : ho(e, "getTabContext")
			}) }), a = Fr.parse(t);
			return a.kind !== "document" ? a : {
				data: je(a.dataBase64),
				fileName: a.fileName,
				kind: a.kind,
				mimeType: a.mimeType,
				title: a.title,
				url: a.url
			};
		}
		async claimTab(e) {
			const t = ho(e, "claimTab"), a = await this.#a.send({ command: Zr({
				browser_id: this.#e,
				tab_id: t
			}) });
			return this.#t(a);
		}
	};
	const ho = (e, t) => {
		if (typeof e == "string") {
			if (e.length === 0) throw new Error(\`browser.user.\${t} received an empty tab id\`);
			return e;
		}
		if (e && typeof e == "object" && typeof e.id == "string") return e.id;
		throw new Error(\`browser.user.\${t} expects a tab returned by browser.user.openTabs() or a tab id\`);
	}, mo = Object.getOwnPropertyDescriptor(RegExp.prototype, "source")?.get;
	function Le(e) {
		if (e == null || typeof e != "object" || !mo) return !1;
		try {
			return Reflect.apply(mo, e, []), !0;
		} catch {
			return !1;
		}
	}
	function po(e) {
		if (e == null || typeof e != "object") return !1;
		const t = Object.getPrototypeOf(e);
		return t === null || Object.getPrototypeOf(t) === null;
	}
	function Zm(e, t) {
		if (e == null || typeof e != "object") return !1;
		try {
			return "message" in e && e.message === t;
		} catch {
			return !1;
		}
	}
	function I(e) {
		for (const t of ["timeout", "timeoutMs"]) {
			const a = e?.[t];
			if (a != null) return {
				timeout_ms: a,
				playwright_timeout_option: t
			};
		}
		return {};
	}
	function fe(e, t) {
		const a = e instanceof Error ? e.message : String(e), r = /* @__PURE__ */ new Error(\`\${a}
\${t}\`);
		return e instanceof Error && e.stack && (r.stack = \`\${r.name}: \${r.message}
\${e.stack}\`), r;
	}
	function Um(e, t) {
		const a = e instanceof Error ? e.message : String(e);
		return /strict mode violation/i.test(a) ? "multiple_matches" : /intercept|receives pointer events/i.test(a) ? "intercepted" : t.matchCount === 0 ? "no_matches" : t.visibleCount === 0 ? "no_visible_match" : "action_failed";
	}
	function Fm(e, t) {
		const a = _o(t);
		if (typeof e == "string") {
			if (e.length === 0) throw new Error("playwright.evaluate requires a pageFunction");
			return \`const arg = \${a};
return (\${e});\`;
		}
		if (typeof e == "function") return [
			\`const arg = \${a};\`,
			\`const __playwrightEvaluate = (\${e.toString()});\`,
			"return await __playwrightEvaluate(arg);"
		].join(\`
\`);
		throw new Error("playwright.evaluate requires a string or function");
	}
	function fo(e, t, a) {
		const r = _o(t), s = a === "all" ? "locator.evaluateAll" : "locator.evaluate";
		if (typeof e == "string") {
			if (e.length === 0) throw new Error(\`\${s} requires a pageFunction\`);
			return \`const arg = \${r};
return (\${e});\`;
		}
		if (typeof e == "function") return [
			\`const arg = \${r};\`,
			\`const __playwrightEvaluate = (\${e.toString()});\`,
			\`return await __playwrightEvaluate(\${a === "all" ? "elements" : "element"}, arg);\`
		].join(\`
\`);
		throw new Error(\`\${s} requires a string or function\`);
	}
	function _o(e) {
		if (e === void 0) return "undefined";
		try {
			const t = JSON.stringify(e);
			if (t !== void 0) return t;
		} catch (t) {
			throw fe(t, "playwright.evaluate arg must be JSON-serializable");
		}
		throw new Error("playwright.evaluate arg must be JSON-serializable");
	}
	function yo(e, t) {
		const { x: a, y: r } = t;
		if (!Number.isFinite(a) || !Number.isFinite(r)) throw new Error(\`\${e} requires numeric x and y coordinates\`);
		return {
			x: a,
			y: r
		};
	}
	function Vm(e) {
		const t = Array.isArray(e) ? e : [e];
		if (!t.length) throw new Error("locator.selectOption requires at least one value");
		return t.map((a) => {
			if (typeof a == "string") return { value: a };
			if (!a || typeof a != "object") throw new Error("locator.selectOption requires a string or { value?, label?, index? }");
			const r = {};
			if (a.value !== void 0) {
				if (typeof a.value != "string") throw new Error("locator.selectOption value must be a string");
				r.value = a.value;
			}
			if (a.label !== void 0) {
				if (typeof a.label != "string") throw new Error("locator.selectOption label must be a string");
				r.label = a.label;
			}
			if (a.index !== void 0) {
				if (!Number.isInteger(a.index) || a.index < 0) throw new Error("locator.selectOption index must be a non-negative integer");
				r.index = a.index;
			}
			if (r.value === void 0 && r.label === void 0 && r.index === void 0) throw new Error("locator.selectOption requires value, label, or index for each selection");
			return r;
		});
	}
	const bo = Symbol("browserAuthSelectorDetails");
	var _e = class A {
		#e;
		#t;
		#a;
		#r;
		#s;
		#i;
		#n;
		constructor({ browserId: t, tabId: a, selector: r, transport: s, collectionReadCache: o, collectionReadIndex: c, collectionRelativeSelector: l }) {
			this.#e = t, this.#t = a, this.#a = r, this.#r = s, this.#s = o, this.#i = c, this.#n = l;
		}
		static browserAuthSelector(t) {
			return t[bo]();
		}
		[bo]() {
			return {
				browserId: this.#e,
				selector: this.#a,
				tabId: this.#t
			};
		}
		async click(t = {}) {
			const a = I(t);
			try {
				await this.#r.send({
					command: Mi({
						browser_id: this.#e,
						tab_id: this.#t,
						selector: this.#a,
						modifiers: t.modifiers,
						button: t.button,
						force: t.force,
						...a
					}),
					timeoutMs: a.timeout_ms
				}), this.#s?.clear();
			} catch (r) {
				throw await this.actionError(r, "click", \`waiting on click for selector \${this.#a}\`);
			}
		}
		async dblclick(t = {}) {
			const a = I(t);
			try {
				await this.#r.send({
					command: ji({
						browser_id: this.#e,
						tab_id: this.#t,
						selector: this.#a,
						modifiers: t.modifiers,
						button: t.button,
						force: t.force,
						...a
					}),
					timeoutMs: a.timeout_ms
				}), this.#s?.clear();
			} catch (r) {
				throw await this.actionError(r, "dblclick", \`waiting on dblclick for selector \${this.#a}\`);
			}
		}
		async selectOption(t, a) {
			const r = I(a), s = Vm(t);
			try {
				await this.#r.send({
					command: sn({
						browser_id: this.#e,
						tab_id: this.#t,
						selector: this.#a,
						selections: s,
						...r
					}),
					timeoutMs: r.timeout_ms
				}), this.#s?.clear();
			} catch (o) {
				throw await this.actionError(o, "selectOption", \`locator.selectOption failed for selector \${this.#a}\`);
			}
		}
		async fill(t, a) {
			const r = I(a);
			if (t == null) throw new Error("locator.fill requires a value");
			try {
				await this.#r.send({
					command: wt({
						browser_id: this.#e,
						tab_id: this.#t,
						selector: this.#a,
						value: t,
						replace: !0,
						...r
					}),
					timeoutMs: r.timeout_ms
				}), this.#s?.clear();
			} catch (s) {
				throw await this.actionError(s, "fill", \`locator.fill failed for selector \${this.#a}\`);
			}
		}
		async type(t, a) {
			const r = I(a);
			if (t == null) throw new Error("locator.type requires a value");
			try {
				await this.#r.send({
					command: wt({
						browser_id: this.#e,
						tab_id: this.#t,
						selector: this.#a,
						value: t,
						replace: !1,
						...r
					}),
					timeoutMs: r.timeout_ms
				}), this.#s?.clear();
			} catch (s) {
				throw await this.actionError(s, "type", \`locator.type failed for selector \${this.#a}\`);
			}
		}
		async pressSequentially(t, a = {}) {
			const r = I(a);
			if (t == null) throw new Error("locator.pressSequentially requires a value");
			try {
				await this.#r.send({
					command: Ji({
						browser_id: this.#e,
						tab_id: this.#t,
						selector: this.#a,
						value: t,
						...r
					}),
					timeoutMs: r.timeout_ms
				}), this.#s?.clear();
			} catch (s) {
				throw await this.actionError(s, "pressSequentially", \`locator.pressSequentially failed for selector \${this.#a}\`);
			}
		}
		async press(t, a) {
			const r = I(a);
			if (t == null) throw new Error("locator.press requires a value");
			try {
				await this.#r.send({
					command: zi({
						browser_id: this.#e,
						tab_id: this.#t,
						selector: this.#a,
						value: t,
						...r
					}),
					timeoutMs: r.timeout_ms
				}), this.#s?.clear();
			} catch (s) {
				throw await this.actionError(s, "press", \`locator.press failed for selector \${this.#a}\`);
			}
		}
		async setChecked(t, a = {}) {
			const r = I(a);
			if (typeof t != "boolean") throw new Error("locator.setChecked requires a boolean");
			try {
				await this.#r.send({
					command: cn({
						browser_id: this.#e,
						tab_id: this.#t,
						selector: this.#a,
						checked: t,
						force: a.force,
						...r
					}),
					timeoutMs: r.timeout_ms
				}), this.#s?.clear();
			} catch (s) {
				throw await this.actionError(s, "setChecked", \`locator.setChecked(\${t}) failed for selector \${this.#a}\`);
			}
		}
		async check(t = {}) {
			await this.setChecked(!0, t);
		}
		async uncheck(t = {}) {
			await this.setChecked(!1, t);
		}
		async waitFor(t) {
			const { state: a = "visible" } = t ?? {}, r = I(t);
			try {
				await this.#r.send({
					command: Xi({
						browser_id: this.#e,
						tab_id: this.#t,
						selector: this.#a,
						state: a,
						...r
					}),
					timeoutMs: r.timeout_ms
				});
			} catch (s) {
				throw await this.actionError(s, "waitFor", \`locator.waitFor(\${a}) timed out for selector \${this.#a}\`);
			}
		}
		async count() {
			return (await this.#r.send({ command: gt({
				browser_id: this.#e,
				tab_id: this.#t,
				selector: this.#a
			}) })).count;
		}
		async all() {
			const t = await this.count(), a = new Wm({
				browserId: this.#e,
				tabId: this.#t,
				selector: this.#a,
				transport: this.#r
			});
			return Array.from({ length: t }, (r, s) => new A({
				browserId: this.#e,
				tabId: this.#t,
				selector: \`\${this.#a} >> nth=\${s}\`,
				transport: this.#r,
				collectionReadCache: a,
				collectionReadIndex: s
			}));
		}
		async textContent(t) {
			const a = I(t), r = await this.cachedRead(a);
			return r ? r.text_content : (await this.#r.send({
				command: gn({
					browser_id: this.#e,
					tab_id: this.#t,
					selector: this.#a,
					...a
				}),
				timeoutMs: a.timeout_ms
			})).value;
		}
		async innerText(t) {
			const a = I(t), r = await this.cachedRead(a);
			return r ? r.inner_text : (await this.#r.send({
				command: xn({
					browser_id: this.#e,
					tab_id: this.#t,
					selector: this.#a,
					...a
				}),
				timeoutMs: a.timeout_ms
			})).value;
		}
		async getAttribute(t, a) {
			const r = I(a);
			if (!t) throw new Error("locator.getAttribute requires a name");
			const s = await this.cachedRead(r);
			return s ? Object.prototype.hasOwnProperty.call(s.attributes, t) ? s.attributes[t] ?? null : null : (await this.#r.send({
				command: kn({
					browser_id: this.#e,
					tab_id: this.#t,
					selector: this.#a,
					name: t,
					...r
				}),
				timeoutMs: r.timeout_ms
			})).value;
		}
		async isVisible() {
			return (await this.#r.send({ command: un({
				browser_id: this.#e,
				tab_id: this.#t,
				selector: this.#a
			}) })).value;
		}
		async isEnabled() {
			return (await this.#r.send({ command: pn({
				browser_id: this.#e,
				tab_id: this.#t,
				selector: this.#a
			}) })).value;
		}
		async allTextContents(t) {
			const a = I(t);
			return (await this.#r.send({
				command: yn({
					browser_id: this.#e,
					tab_id: this.#t,
					selector: this.#a,
					...a
				}),
				timeoutMs: a.timeout_ms
			})).values;
		}
		async evaluate(t, a, r) {
			const s = I(r);
			return (await this.#r.send({
				command: Be({
					browser_id: this.#e,
					script: fo(t, a),
					selector: this.#a,
					tab_id: this.#t,
					...s
				}),
				timeoutMs: s.timeout_ms
			})).value;
		}
		async evaluateAll(t, a, r) {
			const s = I(r);
			return (await this.#r.send({
				command: Be({
					browser_id: this.#e,
					script: fo(t, a, "all"),
					selector: this.#a,
					selector_mode: "all",
					tab_id: this.#t,
					...s
				}),
				timeoutMs: s.timeout_ms
			})).value;
		}
		async actionError(t, a, r) {
			try {
				const { count: o, diagnostics: c } = await this.#r.send({
					command: gt({
						browser_id: this.#e,
						tab_id: this.#t,
						selector: this.#a,
						include_diagnostics: !0,
						timeout_ms: 1e3
					}),
					timeoutMs: 1e3
				});
				if (!c) return fe(t, r);
				const l = {
					matchCount: o,
					...c
				};
				return fe(t, \`\${r}
Locator diagnostics: \${JSON.stringify({
					kind: Um(t, l),
					action: a,
					locator: this.#a,
					...l,
					truncated: l.matchCount > l.matches.length
				})}\`);
			} catch {
				return fe(t, r);
			}
		}
		async downloadMedia(t) {
			const a = {
				timeout_ms: 12e4,
				...I(t)
			};
			try {
				const r = await this.#r.send({
					command: Zi({
						browser_id: this.#e,
						tab_id: this.#t,
						selector: this.#a,
						...a
					}),
					timeoutMs: a.timeout_ms
				});
				return this.#s?.clear(), r.path;
			} catch (r) {
				throw await this.actionError(r, "downloadMedia", \`locator.downloadMedia failed for selector \${this.#a}\`);
			}
		}
		locator(t, a = {}) {
			if (!t) throw new Error("locator.locator requires a selector");
			return new A({
				browserId: this.#e,
				tabId: this.#t,
				selector: \`\${this.#a} >> \${t}\`,
				transport: this.#r,
				collectionReadCache: this.#s,
				collectionReadIndex: this.#i,
				collectionRelativeSelector: this.#s && this.#i !== void 0 ? V(this.#n, t) : void 0
			}).filter(a);
		}
		first() {
			return new A({
				browserId: this.#e,
				tabId: this.#t,
				selector: \`\${this.#a} >> nth=0\`,
				transport: this.#r,
				collectionReadCache: this.#s,
				collectionReadIndex: this.#i,
				collectionRelativeSelector: this.#s && this.#i !== void 0 ? V(this.#n, "nth=0") : void 0
			});
		}
		last() {
			return new A({
				browserId: this.#e,
				tabId: this.#t,
				selector: \`\${this.#a} >> nth=-1\`,
				transport: this.#r,
				collectionReadCache: this.#s,
				collectionReadIndex: this.#i,
				collectionRelativeSelector: this.#s && this.#i !== void 0 ? V(this.#n, "nth=-1") : void 0
			});
		}
		nth(t) {
			if (typeof t != "number") throw new Error("locator.nth requires a numeric index");
			return new A({
				browserId: this.#e,
				tabId: this.#t,
				selector: \`\${this.#a} >> nth=\${t}\`,
				transport: this.#r,
				collectionReadCache: this.#s,
				collectionReadIndex: this.#i,
				collectionRelativeSelector: this.#s && this.#i !== void 0 ? V(this.#n, \`nth=\${t}\`) : void 0
			});
		}
		and(t) {
			if (!(t instanceof A)) throw new Error("locator.and requires a PlaywrightLocator");
			if (t.#e !== this.#e || t.#t !== this.#t) throw new Error("Locators must belong to the same tab");
			return new A({
				browserId: this.#e,
				tabId: this.#t,
				selector: \`\${this.#a} >> internal:and=\${JSON.stringify(t.#a)}\`,
				transport: this.#r
			});
		}
		or(t) {
			if (!(t instanceof A)) throw new Error("locator.or requires a PlaywrightLocator");
			if (t.#e !== this.#e || t.#t !== this.#t) throw new Error("Locators must belong to the same tab");
			return new A({
				browserId: this.#e,
				tabId: this.#t,
				selector: \`\${this.#a} >> internal:or=\${JSON.stringify(t.#a)}\`,
				transport: this.#r
			});
		}
		filter(t = {}) {
			const a = [this.#a];
			if (t.hasText !== void 0 && a.push(\`internal:has-text=\${qe(t.hasText, !1)}\`), t.hasNotText !== void 0 && a.push(\`internal:has-not-text=\${qe(t.hasNotText, !1)}\`), t.has !== void 0 && (this.assertCompatibleLocator(t.has, "locator.filter has"), a.push(\`internal:has=\${JSON.stringify(t.has.#a)}\`)), t.hasNot !== void 0 && (this.assertCompatibleLocator(t.hasNot, "locator.filter hasNot"), a.push(\`internal:has-not=\${JSON.stringify(t.hasNot.#a)}\`)), t.visible !== void 0) {
				if (typeof t.visible != "boolean") throw new Error("locator.filter visible must be a boolean");
				a.push(\`visible=\${t.visible}\`);
			}
			const r = a.slice(1).join(" >> "), s = this.#s && this.#i !== void 0 && (!r || this.#n !== void 0);
			return new A({
				browserId: this.#e,
				tabId: this.#t,
				selector: a.join(" >> "),
				transport: this.#r,
				collectionReadCache: s ? this.#s : void 0,
				collectionReadIndex: s ? this.#i : void 0,
				collectionRelativeSelector: s ? V(this.#n, r) : void 0
			});
		}
		getByRole(t, a = {}) {
			const r = xt(t, a);
			return new A({
				browserId: this.#e,
				tabId: this.#t,
				selector: \`\${this.#a} >> \${r}\`,
				transport: this.#r,
				collectionReadCache: this.#s,
				collectionReadIndex: this.#i,
				collectionRelativeSelector: this.#s && this.#i !== void 0 ? V(this.#n, r) : void 0
			});
		}
		getByText(t, a = {}) {
			const r = Tt(t, a);
			return new A({
				browserId: this.#e,
				tabId: this.#t,
				selector: \`\${this.#a} >> \${r}\`,
				transport: this.#r,
				collectionReadCache: this.#s,
				collectionReadIndex: this.#i,
				collectionRelativeSelector: this.#s && this.#i !== void 0 ? V(this.#n, r) : void 0
			});
		}
		getByLabel(t, a = {}) {
			const r = $t(t, a);
			return new A({
				browserId: this.#e,
				tabId: this.#t,
				selector: \`\${this.#a} >> \${r}\`,
				transport: this.#r,
				collectionReadCache: this.#s,
				collectionReadIndex: this.#i,
				collectionRelativeSelector: this.#s && this.#i !== void 0 ? V(this.#n, r) : void 0
			});
		}
		getByPlaceholder(t, a = {}) {
			const r = kt(t, a);
			return new A({
				browserId: this.#e,
				tabId: this.#t,
				selector: \`\${this.#a} >> \${r}\`,
				transport: this.#r,
				collectionReadCache: this.#s,
				collectionReadIndex: this.#i,
				collectionRelativeSelector: this.#s && this.#i !== void 0 ? V(this.#n, r) : void 0
			});
		}
		getByTestId(t) {
			const a = Rt(t);
			return new A({
				browserId: this.#e,
				tabId: this.#t,
				selector: \`\${this.#a} >> \${a}\`,
				transport: this.#r,
				collectionReadCache: this.#s,
				collectionReadIndex: this.#i,
				collectionRelativeSelector: this.#s && this.#i !== void 0 ? V(this.#n, a) : void 0
			});
		}
		async cachedRead(t) {
			return !this.#s || this.#i === void 0 ? null : await this.#s.read({
				index: this.#i,
				relativeSelector: this.#n,
				timeout: t
			});
		}
		assertCompatibleLocator(t, a) {
			if (!(t instanceof A)) throw new Error(\`\${a} requires a PlaywrightLocator\`);
			if (t.#e !== this.#e || t.#t !== this.#t) throw new Error("Locators must belong to the same tab");
		}
	}, Wm = class {
		#e;
		#t;
		#a;
		#r;
		#s = /* @__PURE__ */ new Map();
		constructor({ browserId: e, tabId: t, selector: a, transport: r }) {
			this.#e = e, this.#t = t, this.#a = a, this.#r = r;
		}
		clear() {
			this.#s.clear();
		}
		async read({ index: e, relativeSelector: t, timeout: a }) {
			const r = t ?? "";
			let s = this.#s.get(r);
			return s || (s = this.#i(t, a).catch((o) => {
				throw this.#s.delete(r), o;
			}), this.#s.set(r, s)), (await s)[e] ?? null;
		}
		async #i(e, t) {
			return (await this.#r.send({
				command: In({
					browser_id: this.#e,
					tab_id: this.#t,
					selector: this.#a,
					relative_selector: e,
					...t
				}),
				timeoutMs: t.timeout_ms
			})).values;
		}
	};
	function V(e, t) {
		return e ? t ? \`\${e} >> \${t}\` : e : t || void 0;
	}
	function wo(e) {
		const t = e;
		return e.unicode || t.unicodeSets ? String(e) : String(e).replace(/(^|[^\\\\])(\\\\\\\\)*(["'\`])/g, "$1$2\\\\\\\\$3").replace(/>>/g, "\\\\>\\\\>");
	}
	function qe(e, t) {
		return typeof e != "string" ? wo(e) : \`\${JSON.stringify(e)}\${t ? "s" : "i"}\`;
	}
	function St(e, t) {
		return typeof e != "string" ? wo(e) : \`"\${e.replace(/\\\\/g, "\\\\\\\\").replace(/["]/g, "\\\\\\"")}"\${t ? "s" : "i"}\`;
	}
	function xt(e, t) {
		if (!e) throw new Error("getByRole requires a role");
		const a = [];
		return t.name !== void 0 && a.push(\`[name=\${St(t.name, !!t.exact)}]\`), \`internal:role=\${e}\${a.join("")}\`;
	}
	function Tt(e, t) {
		if (typeof e != "string" && !Le(e)) throw new Error("getByText requires a string or RegExp");
		return \`internal:text=\${qe(e, !!t.exact)}\`;
	}
	function $t(e, t) {
		if (typeof e != "string" && !Le(e)) throw new Error("getByLabel requires a string or RegExp");
		return \`internal:label=\${qe(e, !!t.exact)}\`;
	}
	function kt(e, t) {
		if (typeof e != "string" && !Le(e)) throw new Error("getByPlaceholder requires a string or RegExp");
		return \`internal:attr=[placeholder=\${St(e, !!t.exact)}]\`;
	}
	function Rt(e) {
		if (!e) throw new Error("getByTestId requires a testId");
		return \`internal:testid=[data-testid=\${St(e, !0)}]\`;
	}
	var go = class Bd {
		#e;
		#t;
		#a;
		#r;
		constructor({ browserId: t, tabId: a, frameSelector: r, transport: s }) {
			this.#e = t, this.#t = a, this.#a = r, this.#r = s;
		}
		locator(t) {
			if (!t) throw new Error("frameLocator.locator requires a selector");
			const a = \`\${this.#a} >> internal:control=enter-frame >> \${t}\`;
			return new _e({
				browserId: this.#e,
				tabId: this.#t,
				selector: a,
				transport: this.#r
			});
		}
		frameLocator(t) {
			if (!t) throw new Error("frameLocator.frameLocator requires a selector");
			return new Bd({
				browserId: this.#e,
				tabId: this.#t,
				frameSelector: \`\${this.#a} >> internal:control=enter-frame >> \${t}\`,
				transport: this.#r
			});
		}
		getByRole(t, a = {}) {
			return this.locator(xt(t, a));
		}
		getByText(t, a = {}) {
			return this.locator(Tt(t, a));
		}
		getByLabel(t, a = {}) {
			return this.locator($t(t, a));
		}
		getByPlaceholder(t, a = {}) {
			return this.locator(kt(t, a));
		}
		getByTestId(t) {
			return this.locator(Rt(t));
		}
	}, vo = class {
		#e;
		#t;
		#a;
		#r;
		constructor({ browserId: e, tabId: t, downloadId: a, transport: r }) {
			this.#e = e, this.#t = t, this.#a = a, this.#r = r;
		}
		async path(e) {
			const t = I(e);
			return (await this.#r.send({
				command: eo({
					browser_id: this.#e,
					tab_id: this.#t,
					download_id: this.#a,
					...t
				}),
				timeoutMs: t.timeout_ms
			})).path ?? null;
		}
	}, So = class {
		#e;
		#t;
		#a;
		#r;
		#s;
		constructor({ browserId: e, tabId: t, fileChooserId: a, isMultiple: r, transport: s }) {
			this.#e = e, this.#t = t, this.#a = a, this.#r = r, this.#s = s;
		}
		isMultiple() {
			return this.#r;
		}
		async setFiles(e, t) {
			const a = I(t);
			if (e == null) throw new Error("fileChooser.setFiles requires files");
			const r = Array.isArray(e) ? e : [e];
			if (!r.length) throw new Error("fileChooser.setFiles requires at least one file");
			try {
				await this.#s.send({
					command: no({
						browser_id: this.#e,
						tab_id: this.#t,
						file_chooser_id: this.#a,
						files: r,
						...a
					}),
					timeoutMs: a.timeout_ms
				});
			} catch (s) {
				throw fe(s, "fileChooser.setFiles failed");
			}
		}
	}, xo = class {
		#e;
		#t;
		#a;
		constructor({ browserId: e, tabId: t, transport: a }) {
			this.#e = e, this.#t = t, this.#a = a;
		}
		async goBack() {
			await this.#a.send({ command: ft({
				browser_id: this.#e,
				tab_id: this.#t
			}) });
		}
		async goForward() {
			await this.#a.send({ command: _t({
				browser_id: this.#e,
				tab_id: this.#t
			}) });
		}
		async evaluate(e, t, a) {
			const r = I(a);
			return (await this.#a.send({
				command: Be({
					browser_id: this.#e,
					script: Fm(e, t),
					tab_id: this.#t,
					...r
				}),
				timeoutMs: r.timeout_ms
			})).value;
		}
		locator(e) {
			if (!e) throw new Error("playwright.locator requires a selector");
			return new _e({
				browserId: this.#e,
				tabId: this.#t,
				selector: e,
				transport: this.#a
			});
		}
		getByRole(e, t = {}) {
			return this.locator(xt(e, t));
		}
		getByText(e, t = {}) {
			return this.locator(Tt(e, t));
		}
		getByLabel(e, t = {}) {
			return this.locator($t(e, t));
		}
		getByPlaceholder(e, t = {}) {
			return this.locator(kt(e, t));
		}
		getByTestId(e) {
			return this.locator(Rt(e));
		}
		frameLocator(e) {
			if (!e) throw new Error("playwright.frameLocator requires a selector");
			return new go({
				browserId: this.#e,
				tabId: this.#t,
				frameSelector: e,
				transport: this.#a
			});
		}
		async waitForURL(e, t = {}) {
			const a = I(t);
			if (!e) throw new Error("playwright.waitForURL requires a url");
			await this.#a.send({
				command: An({
					browser_id: this.#e,
					tab_id: this.#t,
					url: e,
					wait_until: t.waitUntil,
					...a
				}),
				timeoutMs: a.timeout_ms
			});
		}
		async waitForLoadState(e = {}) {
			const t = I(e);
			await this.#a.send({
				command: Dn({
					browser_id: this.#e,
					tab_id: this.#t,
					state: e.state,
					...t
				}),
				timeoutMs: t.timeout_ms
			});
		}
		async waitForTimeout(e) {
			if (!Number.isInteger(e) || e < 0) throw new Error("playwright.waitForTimeout requires a non-negative integer");
			await this.#a.send({
				command: Ln({
					browser_id: this.#e,
					tab_id: this.#t,
					timeout_ms: e
				}),
				timeoutMs: e + 2e3
			});
		}
		waitForEvent(e, t = {}) {
			const a = this.#r(e, t);
			return a.catch(() => {}), a;
		}
		async #r(e, t) {
			if (e === "download") {
				const a = {
					timeout_ms: 12e4,
					...I(t)
				}, r = await this.#a.send({
					command: Yn({
						browser_id: this.#e,
						tab_id: this.#t,
						...a
					}),
					timeoutMs: a.timeout_ms
				});
				return new vo({
					browserId: this.#e,
					tabId: this.#t,
					downloadId: r.download_id,
					transport: this.#a
				});
			}
			if (e === "filechooser") {
				const a = I(t), r = await this.#a.send({
					command: ro({
						browser_id: this.#e,
						tab_id: this.#t,
						...a
					}),
					timeoutMs: a.timeout_ms
				});
				return new So({
					browserId: this.#e,
					tabId: this.#t,
					fileChooserId: r.file_chooser_id,
					isMultiple: r.is_multiple,
					transport: this.#a
				});
			}
			throw new Error("playwright.waitForEvent only supports 'download' and 'filechooser'");
		}
		async expectNavigation(e, t = {}) {
			let a;
			if (t.url) a = this.waitForURL(t.url, t);
			else {
				const { playwright_timeout_option: o, timeout_ms: c } = I(t);
				a = this.waitForLoadState({
					state: t.waitUntil,
					...o && { [o]: c }
				});
			}
			const r = Promise.resolve().then(e), [s] = await Promise.all([r, a]);
			return s;
		}
		async elementInfo(e) {
			const t = yo("playwright.elementInfo", e);
			return await this.#a.send({ command: Wn({
				browser_id: this.#e,
				tab_id: this.#t,
				x: t.x,
				y: t.y,
				include_non_interactable: e.includeNonInteractable
			}) });
		}
		async elementScreenshot(e) {
			const t = yo("playwright.elementScreenshot", e);
			return je((await this.#a.send({ command: Gn({
				browser_id: this.#e,
				tab_id: this.#t,
				x: t.x,
				y: t.y,
				include_non_interactable: e.includeNonInteractable
			}) })).data);
		}
		async domSnapshot() {
			return (await this.#a.send({ command: Un({
				browser_id: this.#e,
				tab_id: this.#t
			}) })).dom_snapshot;
		}
	}, To = class {
		#e;
		#t;
		#a;
		constructor({ browserId: e, tabId: t, transport: a }) {
			this.#e = e, this.#t = t, this.#a = a;
		}
		async get_visible_dom() {
			return this.#a.send({ command: xi({
				browser_id: this.#e,
				tab_id: this.#t
			}) });
		}
		async click(e) {
			const t = Ct(e?.node_id, "dom_cua.click");
			await this.#a.send({ command: pi({
				browser_id: this.#e,
				tab_id: this.#t,
				node_id: t
			}) });
		}
		async double_click(e) {
			const t = Ct(e?.node_id, "dom_cua.double_click");
			await this.#a.send({ command: gi({
				browser_id: this.#e,
				tab_id: this.#t,
				node_id: t
			}) });
		}
		async scroll({ node_id: e, x: t, y: a }) {
			if (typeof t != "number" || typeof a != "number") throw new Error("dom_cua.scroll requires x and y numbers");
			const r = e === void 0 ? void 0 : $o(e, "dom_cua.scroll");
			await this.#a.send({ command: Ii({
				browser_id: this.#e,
				tab_id: this.#t,
				node_id: r,
				scroll_x: t,
				scroll_y: a
			}) });
		}
		async type({ text: e }) {
			if (typeof e != "string") throw new Error("dom_cua.type requires text");
			await this.#a.send({ command: Ai({
				browser_id: this.#e,
				tab_id: this.#t,
				text: e
			}) });
		}
		async keypress(e) {
			if (!Array.isArray(e?.keys) || e.keys.length === 0) throw new Error("dom_cua.keypress requires a non-empty keys array");
			await this.#a.send({ command: ki({
				browser_id: this.#e,
				tab_id: this.#t,
				keys: e.keys
			}) });
		}
		async downloadMedia(e) {
			const t = Ct(e?.node_id, "dom_cua.downloadMedia");
			await this.#a.send({
				command: yi({
					browser_id: this.#e,
					tab_id: this.#t,
					node_id: t,
					timeout_ms: e.timeoutMs
				}),
				timeoutMs: e.timeoutMs
			});
		}
	};
	function Ct(e, t) {
		if (e === void 0) throw new Error(\`\${t} requires a node_id\`);
		return $o(e, t);
	}
	function $o(e, t) {
		const a = oe.safeParse(e);
		if (!a.success) throw new Error(\`\${t} \${a.error.issues[0]?.message ?? "has an invalid node_id"}\`);
		return a.data;
	}
	var ko = class {
		#e;
		#t;
		#a;
		constructor({ browserId: e, tabId: t, transport: a }) {
			this.#e = e, this.#t = t, this.#a = a;
		}
		async click(e) {
			if (typeof e?.x != "number" || typeof e?.y != "number") throw new Error("cua.click requires x and y");
			await this.#a.send({ command: Ws({
				browser_id: this.#e,
				tab_id: this.#t,
				x: e.x,
				y: e.y,
				button: e.button,
				keys: e.keypress
			}) });
		}
		async scroll(e) {
			if (typeof e?.x != "number" || typeof e?.y != "number" || typeof e?.scrollX != "number" || typeof e?.scrollY != "number") throw new Error("cua.scroll requires x, y, scrollX, and scrollY");
			await this.#a.send({ command: ci({
				browser_id: this.#e,
				tab_id: this.#t,
				x: e.x,
				y: e.y,
				scroll_x: e.scrollX,
				scroll_y: e.scrollY,
				keys: e.keypress
			}) });
		}
		async double_click(e) {
			if (typeof e?.x != "number" || typeof e?.y != "number") throw new Error("cua.double_click requires x and y");
			await this.#a.send({ command: Ys({
				browser_id: this.#e,
				tab_id: this.#t,
				x: e.x,
				y: e.y,
				keys: e.keypress
			}) });
		}
		async type(e) {
			if (typeof e?.text != "string") throw new Error("cua.type requires text");
			await this.#a.send({ command: ui({
				browser_id: this.#e,
				tab_id: this.#t,
				text: e.text
			}) });
		}
		async keypress(e) {
			if (!Array.isArray(e?.keys) || e.keys.length === 0) throw new Error("cua.keypress requires a non-empty keys array");
			const t = bt.shape.duration.parse(e.duration);
			await this.#a.send({
				command: Qs({
					browser_id: this.#e,
					tab_id: this.#t,
					keys: e.keys,
					duration: t
				}),
				timeoutMs: t ? Math.ceil(t * 1e3) + 2e3 : void 0
			});
		}
		async drag(e) {
			if (!Array.isArray(e?.path) || e.path.length === 0 || e.path.some((t) => typeof t?.x != "number" || typeof t?.y != "number")) throw new Error("cua.drag requires a non-empty path of {x, y} points");
			await this.#a.send({ command: ai({
				browser_id: this.#e,
				tab_id: this.#t,
				path: e.path,
				keys: e.keys
			}) });
		}
		async move(e) {
			if (typeof e?.x != "number" || typeof e?.y != "number") throw new Error("cua.move requires x and y");
			await this.#a.send({ command: ii({
				browser_id: this.#e,
				tab_id: this.#t,
				x: e.x,
				y: e.y,
				keys: e.keys
			}) });
		}
		async downloadMedia(e) {
			if (typeof e?.x != "number" || typeof e?.y != "number") throw new Error("cua.downloadMedia requires x and y");
			await this.#a.send({
				command: Gs({
					browser_id: this.#e,
					tab_id: this.#t,
					x: e.x,
					y: e.y,
					timeout_ms: e.timeoutMs
				}),
				timeoutMs: e.timeoutMs
			});
		}
	}, Ro = class {
		#e;
		#t;
		#a;
		constructor({ browserId: e, tabId: t, transport: a }) {
			this.#e = e, this.#t = t, this.#a = a;
		}
		async get(e = "state", t) {
			const a = await this.#r(e, t);
			switch (a.mode) {
				case "state": return a.state;
				case "screenshot": return a.screenshot;
				case "both": return a.screenshot === void 0 ? { state: a.state } : {
					state: a.state,
					screenshot: a.screenshot
				};
			}
		}
		async write(e = "state", t) {
			const a = await this.#r(e, t);
			a.mode !== "screenshot" && await this.#a.display(a.state), a.mode !== "state" && a.screenshot !== void 0 && await this.#a.display(a.screenshot);
		}
		async click(e, t) {
			await this.#s({
				kind: "click",
				target: e,
				...t?.mouseButton === void 0 ? {} : { mouse_button: t.mouseButton },
				...t?.clickCount === void 0 ? {} : { click_count: t.clickCount },
				...t?.key === void 0 ? {} : { key: t.key },
				...t?.duration === void 0 ? {} : { duration: t.duration }
			});
		}
		async drag(e, t) {
			await this.#s({
				kind: "drag",
				from: e,
				to: t
			});
		}
		async paste(e, t, a) {
			await this.#s({
				kind: "paste",
				element_index: e,
				text: t,
				format: a?.format
			});
		}
		async performSecondaryAction(e, t) {
			await this.#s({
				kind: "perform_secondary_action",
				element_index: e,
				action: t
			});
		}
		async pressKey(e, t, a) {
			await this.#s({
				kind: "press_key",
				element_index: e,
				key: t,
				...a?.duration === void 0 ? {} : { duration: a.duration }
			});
		}
		async scroll(e, t, a) {
			await this.#s({
				kind: "scroll",
				target: e,
				direction: t,
				...a === void 0 ? {} : { pages: a }
			});
		}
		async selectText(e, t, a) {
			await this.#s({
				kind: "select_text",
				element_index: e,
				text: t,
				...a?.prefix === void 0 ? {} : { prefix: a.prefix },
				...a?.suffix === void 0 ? {} : { suffix: a.suffix },
				...a?.selectionType === void 0 ? {} : { selection_type: a.selectionType }
			});
		}
		async setValue(e, t) {
			await this.#s({
				kind: "set_value",
				element_index: e,
				value: t
			});
		}
		async typeText(e, t) {
			await this.#s({
				kind: "type_text",
				element_index: e,
				text: t
			});
		}
		async #r(e, t) {
			const a = await this.#a.send({ command: Ms({
				browser_id: this.#e,
				tab_id: this.#t,
				content: e === "state" ? "axState" : e === "screenshot" ? "screenshot" : "axStateAndScreenshot",
				...t?.disableDiffing === void 0 ? {} : { disable_diffing: t.disableDiffing }
			}) });
			if (e === "state") {
				if (typeof a.state != "string") throw new Error("ax capture returned no accessibility state");
				return {
					mode: e,
					state: a.state
				};
			}
			if (typeof a.data != "string") {
				if (e === "both" && typeof a.screenshot_unavailable == "string" && typeof a.state == "string") return {
					mode: e,
					state: a.state
				};
				throw new Error("ax capture returned no screenshot data");
			}
			const r = je(a.data);
			if (e === "screenshot") return {
				mode: e,
				screenshot: r
			};
			if (typeof a.state != "string") throw new Error("ax capture returned no accessibility state");
			return {
				mode: e,
				state: a.state,
				screenshot: r
			};
		}
		async #s(e) {
			await this.#a.send({ command: qs({
				browser_id: this.#e,
				tab_id: this.#t,
				action: e
			}) });
		}
	}, Co = class {
		#e;
		#t;
		#a;
		constructor({ browserId: e, tabId: t, transport: a }) {
			this.#e = e, this.#t = t, this.#a = a;
		}
		async export() {
			return (await this.#a.send({ command: ls({
				browser_id: this.#e,
				tab_id: this.#t
			}) })).path;
		}
		async exportGsuite(e) {
			return (await this.#a.send({ command: ps({
				browser_id: this.#e,
				tab_id: this.#t,
				format: e
			}) })).path;
		}
		async exportYouTubeTranscript() {
			const e = await this.#a.send({ command: ys({
				browser_id: this.#e,
				tab_id: this.#t
			}) });
			return "path" in e ? e.path : e;
		}
	}, Io = class {
		#e;
		#t;
		#a;
		constructor({ browserId: e, tabId: t, transport: a }) {
			this.#e = e, this.#t = t, this.#a = a;
		}
		async readText() {
			return (await this.#a.send({ command: gs({
				browser_id: this.#e,
				tab_id: this.#t
			}) })).text;
		}
		async writeText(e) {
			if (e == null) throw new Error("tab.clipboard.writeText requires text");
			await this.#a.send({ command: xs({
				browser_id: this.#e,
				tab_id: this.#t,
				text: e
			}) });
		}
		async read() {
			return (await this.#a.send({ command: ks({
				browser_id: this.#e,
				tab_id: this.#t
			}) })).items.map((e) => ({
				entries: e.entries.map((t) => ({
					mimeType: t.mime_type,
					text: t.text,
					base64: t.base64
				})),
				presentationStyle: e.presentation_style
			}));
		}
		async write(e) {
			if (!Array.isArray(e) || e.length === 0) throw new Error("tab.clipboard.write requires at least one clipboard item");
			await this.#a.send({ command: Is({
				browser_id: this.#e,
				tab_id: this.#t,
				items: e.map((t) => ({
					presentation_style: t.presentationStyle,
					entries: t.entries.map((a) => ({
						mime_type: a.mimeType,
						text: a.text,
						base64: a.base64
					}))
				}))
			}) });
		}
	}, Po = class {
		#e;
		#t;
		#a;
		constructor({ browserId: e, tabId: t, transport: a }) {
			this.#e = e, this.#t = t, this.#a = a;
		}
		async logs(e = {}) {
			const t = zm(e.filter), a = Hm(e.levels), r = Gm(e.limit), s = {
				browser_id: this.#e,
				tab_id: this.#t,
				...t !== void 0 ? { filter: t } : {},
				...a !== void 0 ? { levels: a } : {},
				...r !== void 0 ? { limit: r } : {}
			};
			return (await this.#a.send({ command: es(s) })).logs;
		}
	};
	const zm = (e) => {
		if (e != null) {
			if (typeof e != "string") throw new Error("tab.dev.logs received an invalid filter");
			return e;
		}
	}, Hm = (e) => {
		if (e != null) {
			if (!Array.isArray(e) || e.length === 0) throw new Error("tab.dev.logs received invalid levels");
			return e.map((t) => {
				if (t === "warning") return "warn";
				if (Me.options.includes(t)) return t;
				throw new Error(\`tab.dev.logs received invalid level "\${String(t)}"\`);
			});
		}
	}, Gm = (e) => {
		if (e != null) {
			if (!Number.isInteger(e) || e <= 0) throw new Error("tab.dev.logs received an invalid limit");
			return e;
		}
	};
	var It = class {
		constructor(e, t, a, r) {
			this.transport = e, this.browserId = t, this.documentationApi = a, this.info = r;
		}
		get id() {
			return this.info.id;
		}
		async documentation() {
			return await this.documentationApi.get(\`capabilities/browser/\${this.id}\`);
		}
	}, ee = class {
		constructor(e, t, a, r, s) {
			this.transport = e, this.browserId = t, this.tabId = a, this.documentationApi = r, this.info = s;
		}
		get id() {
			return this.info.id;
		}
		async documentation() {
			return await this.documentationApi.get(\`capabilities/tab/\${this.id}\`);
		}
	};
	function Pt({ capability: e, info: t, internalOnly: a }) {
		return {
			capability: e,
			create: (r) => new e({
				...r,
				info: t
			}),
			id: t.id,
			info: t,
			...a == null ? {} : { internalOnly: a }
		};
	}
	function te({ capability: e, info: t, internalOnly: a }) {
		return {
			capability: e,
			create: (r) => new e({
				...r,
				info: t
			}),
			id: t.id,
			info: t,
			...a == null ? {} : { internalOnly: a }
		};
	}
	var Eo = class {
		#e;
		constructor(e) {
			this.#e = e;
		}
		async get(e) {
			const t = this.#e[e];
			if (!t) throw new Error(\`Capability is not available: \${e}\`);
			return t;
		}
		async list() {
			return Object.values(this.#e).map((e) => e.info);
		}
	};
	const Et = b([
		"captcha_failed",
		"bot_access_denied",
		"challenge_loop",
		"unexpected_bot_error"
	]), Jm = b([
		...Et.options,
		"access_denied",
		"sign_in_blocked",
		"add_to_cart_blocked",
		"purchase_blocked",
		"other"
	]), Ao = n({
		ad_screen_percent: d().min(0).max(100).optional(),
		content_obscured: v().optional(),
		site_broken: v().optional(),
		sms_or_phone_required: v().optional(),
		email_verification_required: v().optional(),
		sso_required: v().optional(),
		password_unavailable: v().optional(),
		password_rejected: v().optional(),
		mobile_app_required: v().optional(),
		kyc_document_required: v().optional(),
		biometric_or_photo_video_required: v().optional(),
		support_contact_required: v().optional(),
		captcha_seen: v().optional(),
		captcha_solved: v().optional(),
		captcha_failed_or_retried: v().optional(),
		captcha_unsolved_after_retries: v().optional(),
		human_intervention_needed: v().optional(),
		hard_block: v().optional(),
		mobile_app_name: i().max(80).optional()
	}), Km = n({
		reason: Jm,
		issue_id: i().uuid().optional(),
		action: b([
			"navigate",
			"sign_in",
			"sign_up",
			"add_to_cart",
			"checkout",
			"purchase",
			"verify",
			"other"
		]).optional(),
		error_excerpt: i().min(1).max(256).optional(),
		observations: Ao.optional()
	}).extend({
		action: b([
			"navigate",
			"search",
			"sign_in",
			"sign_up",
			"add_to_cart",
			"checkout",
			"purchase"
		]),
		reason: b([
			...Et.options,
			"access_denied",
			"site_error",
			"data_error",
			"other"
		]).default("other"),
		observations: Ao.refine((e) => Object.values(e).some((t) => t !== void 0 && (typeof t != "string" || t.trim().length > 0)), "Include at least one observation checked on this page or task.")
	}), Oo = n({
		browser_user_agent: i().max(256).optional().catch(void 0),
		browser_platform: i().max(256).optional().catch(void 0),
		browser_language: i().max(256).optional().catch(void 0),
		browser_languages: i().max(256).optional().catch(void 0),
		browser_timezone: i().max(256).optional().catch(void 0),
		browser_timezone_offset_minutes: d().optional().catch(void 0),
		navigator_webdriver: v().optional().catch(void 0),
		hardware_concurrency: d().optional().catch(void 0),
		max_touch_points: d().optional().catch(void 0),
		viewport_width: d().optional().catch(void 0),
		viewport_height: d().optional().catch(void 0),
		window_width: d().optional().catch(void 0),
		window_height: d().optional().catch(void 0),
		device_pixel_ratio: d().optional().catch(void 0),
		screen_width: d().optional().catch(void 0),
		screen_height: d().optional().catch(void 0),
		screen_color_depth: d().optional().catch(void 0),
		document_age_ms: d().optional().catch(void 0),
		first_party_cookie_count: d().int().nonnegative().optional().catch(void 0),
		web_mcp_exposed_apis: i().max(128).optional().catch(void 0),
		web_mcp_form_active: v().optional().catch(void 0),
		document_http_status: d().int().min(100).max(599).optional(),
		observed_failed_requests: g(n({
			request_url: i().url().max(2048),
			http_status: d().int().min(400).max(599),
			age_ms: d().nonnegative()
		})).max(5),
		error_excerpt: i().min(1).max(256).optional()
	});
	var Ym = u({
		PayloadSchema: () => At,
		ResultSchema: () => Mo,
		commandType: () => No,
		create: () => Do,
		send: () => Bo
	});
	const No = "tab_browsing_issue_report", At = Km.extend({
		browser_id: i(),
		tab_id: i()
	}), Mo = n({
		status: T("reported"),
		hostname: i().nullable(),
		issue_id: i().uuid().optional(),
		evidence: Oo.pick({
			document_http_status: !0,
			observed_failed_requests: !0,
			error_excerpt: !0
		}).optional()
	});
	function Do(e) {
		return new h(No, At, e);
	}
	async function Bo(e, t) {
		const a = await e.send({ command: Do(At.parse(t)) });
		return Mo.parse(a);
	}
	const Xm = {
		id: "browsingIssue",
		description: "When navigation, search, sign-in, signup, add to cart, checkout or purchase fails, read the browsingIssue guidance and report a matching issue on that tab before a remedy or final answer. A finished load that stays blank or incomplete, or a submission that returns to the same form, can prevent the requested action even if the user asked what you see. Skip expected steps that are still progressing."
	};
	var jo = class extends ee {
		constructor({ browserId: e, documentation: t, info: a, tabId: r, transport: s }) {
			super(s, e, r, t, a);
		}
		async report(e) {
			return Bo(this.transport, {
				...e,
				browser_id: this.browserId,
				tab_id: this.tabId
			});
		}
	};
	const Lo = te({
		capability: jo,
		info: Xm
	}), Qm = n({ stage: T("reached") }).strict(), qo = b([
		"yes",
		"no",
		"unknown"
	]).optional(), Ot = {
		merchant_account_state: b([
			"guest",
			"signed_in",
			"unknown"
		]).optional(),
		payment_source: b([
			"openai_wallet",
			"merchant_saved",
			"other",
			"unknown"
		]).optional(),
		required_human_intervention: qo,
		saw_captcha: qo,
		observed_total: n({
			amount: i().trim().max(64).regex(/^[0-9]+(?:\\.[0-9]+)?$/),
			currency: i().trim().regex(/^[A-Z]{3}$/),
			kind: b([
				"total",
				"subtotal",
				"estimate"
			]).optional()
		}).strict().optional()
	}, Zo = b([
		"submitted",
		"stopped_before_submit",
		"unknown"
	]), ep = n({
		...Ot,
		submission: T("submitted"),
		outcome: T("confirmed"),
		order_reference: i().trim().min(1).max(256).optional()
	}).strict(), tp = n({
		...Ot,
		submission: Zo,
		outcome: b(["failed", "unknown"]),
		reason: b([
			"payment_declined",
			"payment_error",
			"verification_required",
			"session_expired",
			"bot_blocked",
			"fraud_blocked"
		]).optional()
	}).strict(), ap = n({
		...Ot,
		submission: Zo,
		outcome: T("unknown"),
		reason: T("user_handoff")
	}).strict(), Nt = {
		stage: T("outcome"),
		attempt_id: i().uuid()
	}, rp = ep.extend(Nt), sp = tp.extend(Nt), ip = ap.extend(Nt);
	var np = u({
		PayloadSchema: () => Mt,
		ResultSchema: () => Fo,
		commandType: () => Uo,
		create: () => Vo
	});
	const Uo = "tab_checkout_report", Ze = {
		browser_id: i(),
		tab_id: i(),
		client_timeout_ms: d().optional()
	}, Mt = he([
		Qm.extend(Ze),
		rp.extend(Ze),
		sp.extend(Ze),
		ip.extend(Ze)
	]), Fo = n({
		status: T("reported"),
		attempt_id: i().uuid()
	});
	function Vo(e) {
		return new h(Uo, Mt, e);
	}
	var op = u({ Report: () => np });
	const cp = {
		id: "checkout",
		description: "Report when a browser task reaches checkout and how the checkout attempt ends."
	};
	var Wo = class extends ee {
		constructor({ browserId: e, documentation: t, info: a, tabId: r, transport: s }) {
			super(s, e, r, t, a);
		}
		async begin() {
			const { attempt_id: e } = await this.#e({ stage: "reached" });
			return Object.freeze({ end: (t) => this.#e({
				...t,
				stage: "outcome",
				attempt_id: e
			}) });
		}
		async #e(e) {
			const t = Mt.safeParse({
				...e,
				browser_id: this.browserId,
				tab_id: this.tabId
			});
			if (!t.success) throw new Error("Invalid checkout report.");
			const a = await this.transport.send({ command: Vo(t.data) });
			return Fo.parse(a);
		}
	};
	const zo = te({
		capability: Wo,
		info: cp
	}), Ho = n({
		session_id: i().min(1).optional(),
		target_id: i().min(1).optional()
	}).refine((e) => e.session_id == null != (e.target_id == null), "CDP target must provide exactly one of session_id or target_id."), dp = n({
		extensionId: i().optional(),
		sessionId: i().optional(),
		tabId: d().int().optional(),
		targetId: i().optional()
	}), lp = n({
		sequence: d().int().positive(),
		source: dp,
		method: i().min(1),
		params: me(i(), F()).optional()
	});
	var up = u({
		PayloadSchema: () => Jo,
		ResultSchema: () => Ko,
		commandType: () => Go,
		create: () => Yo
	});
	const Go = "tab_cdp_call", Jo = n({
		browser_id: i(),
		tab_id: i(),
		method: i().min(1),
		params: me(i(), F()).optional(),
		target: Ho.optional(),
		timeout_ms: d().int().positive().optional()
	}), Ko = F();
	function Yo(e) {
		return new h(Go, Jo, e);
	}
	var hp = u({
		PayloadSchema: () => Qo,
		ResultSchema: () => ec,
		commandType: () => Xo,
		create: () => tc
	});
	const Xo = "tab_cdp_events", Qo = n({
		after_sequence: d().int().nonnegative().optional(),
		browser_id: i(),
		limit: d().int().positive().max(1e3).optional(),
		methods: g(i().min(1)).min(1).optional(),
		tab_id: i(),
		target: Ho.optional(),
		timeout_ms: d().int().nonnegative().optional()
	}), ec = n({
		cursor: d().int().nonnegative(),
		events: g(lp),
		hasMore: v(),
		truncated: v()
	});
	function tc(e) {
		return new h(Xo, Qo, e);
	}
	var mp = u({
		Call: () => up,
		Events: () => hp
	});
	const pp = {
		id: "cdp",
		description: "Send raw Chrome DevTools Protocol commands and read debugger events through a supported tab for developer use cases."
	}, fp = 2e3;
	var ac = class extends ee {
		constructor({ browserId: e, documentation: t, info: a, tabId: r, transport: s }) {
			super(s, e, r, t, a);
		}
		async send(e, t, a) {
			const r = await this.transport.send({
				command: Yo({
					browser_id: this.browserId,
					method: e,
					params: t,
					tab_id: this.tabId,
					target: sc(a?.target),
					timeout_ms: a?.timeoutMs
				}),
				timeoutMs: a?.timeoutMs
			});
			return Ko.parse(r);
		}
		async readEvents(e) {
			const t = await this.transport.send({
				command: tc({
					after_sequence: e?.afterSequence,
					browser_id: this.browserId,
					limit: e?.limit,
					methods: e?.methods,
					tab_id: this.tabId,
					target: sc(e?.target),
					timeout_ms: e?.timeoutMs
				}),
				timeoutMs: _p(e?.timeoutMs)
			});
			return ec.parse(t);
		}
	};
	const rc = te({
		capability: ac,
		info: pp
	});
	function sc(e) {
		if (e != null) return {
			session_id: e.sessionId,
			target_id: e.targetId
		};
	}
	function _p(e) {
		return e != null && e > 0 ? e + fp : void 0;
	}
	const ic = /^[A-Za-z0-9_-]{1,48}$/, nc = new Set([
		"__proto__",
		"constructor",
		"prototype"
	]), yp = n({
		id: i().regex(ic).refine((e) => !nc.has(e)),
		label: i(),
		type: i().min(1),
		autocomplete: i().nullable().optional(),
		required: v(),
		selector: i()
	}), bp = n({
		selector: i(),
		action: b(["click", "press_enter"])
	}), wp = n({
		id: i().regex(ic).refine((e) => !nc.has(e)),
		label: i().trim().min(1).max(120),
		selector: i().optional(),
		field_ids: g(i()).max(6).optional()
	}).refine((e) => e.selector != null != (e.field_ids?.length ?? 0) > 0, "browser auth options require either a selector or credential fields"), gp = n({
		origin: i(),
		account_identifier: i().min(1).max(320).refine((e) => e.trim().length > 0).optional(),
		fields: g(yp).max(6),
		options: g(wp).min(2).max(10).optional(),
		qr_code: T(!0).optional(),
		submit: bp.optional(),
		otpHandle: i().min(1).max(16384).optional()
	}).refine((e) => e.account_identifier == null || e.fields.length === 1 && e.fields[0]?.type === "password" && e.options == null && e.qr_code == null && e.otpHandle == null, "account_identifier is only supported for a password-only sign-in").refine((e) => e.fields.length > 0 || e.options != null || e.qr_code === !0, "browser auth requests require credential fields, sign-in options, or a QR code");
	var vp = u({
		PayloadSchema: () => cc,
		ResultSchema: () => Ue,
		SubmissionAttemptEventSchema: () => dc,
		SubmissionDiagnosticsSchema: () => lc,
		SubmissionRejectionSchema: () => Dt,
		TerminalStatusSchema: () => Bt,
		commandType: () => oc,
		create: () => uc
	});
	const oc = "tab_browser_auth_handoff", cc = gp.and(n({
		browser_id: i(),
		tab_id: i()
	})), Dt = n({
		outcome: b(["origin_changed", "submission_failed"]),
		reason: b([
			"request_url_invalid",
			"request_scheme",
			"request_origin",
			"paused_iframe",
			"iframe_origin",
			"child_frame_origin",
			"other"
		]),
		request_class: b([
			"main_document",
			"background",
			"other"
		]),
		submission_phase: b([
			"pending",
			"settled",
			"not_applicable"
		])
	}), dc = n({
		sequence: d().int().min(0).max(65535),
		kind: b([
			"prompt_completed",
			"field_fill_started",
			"field_fill_completed",
			"field_fill_uncertain",
			"url_changed",
			"document_changed",
			"frame_changed",
			"reinspection_started",
			"reinspection_succeeded",
			"reinspection_failed",
			"site_request",
			"site_navigation",
			"site_submission_verified",
			"submit_started",
			"attempt_completed"
		]),
		phase: b([
			"prompt",
			"filling",
			"before_submit",
			"submitting",
			"settled"
		]),
		field_index: d().int().min(0).max(63).optional(),
		reinspection: d().int().min(1).max(3).optional(),
		outcome: b([
			"submitted",
			"unavailable",
			"origin_changed",
			"page_changed",
			"locator_invalid",
			"submission_failed",
			"prompt_changed"
		]).optional(),
		request_class: b(["main_document", "background"]).optional(),
		method: b([
			"get",
			"post",
			"other"
		]).optional(),
		origin_relation: b([
			"same",
			"cross",
			"other"
		]).optional()
	}), lc = n({
		schema_version: T(1),
		request_id: i().uuid(),
		submission_mode: b(["ordinary", "private"]),
		first_rejection: Dt.optional(),
		terminal_rejection: Dt.optional(),
		attempt_events: g(dc).max(64).optional(),
		dropped_attempt_events: d().int().min(0).max(65535).optional()
	}), Bt = b([
		"submitted",
		"declined",
		"cancelled",
		"unavailable",
		"expired",
		"origin_changed",
		"page_changed",
		"locator_invalid",
		"submission_failed"
	]), Ue = n({
		status: Bt.or(T("unknown")),
		credential_handle: i().min(1).max(128).optional(),
		locator_error: n({
			field_id: i(),
			reason: T("not_user_visible")
		}).optional(),
		selected_option: i().optional(),
		reason: T("user_took_over").optional(),
		submission_diagnostics: lc.optional()
	});
	function uc(e) {
		return new h(oc, cc, e);
	}
	var Sp = u({
		PayloadSchema: () => mc,
		ResultSchema: () => xp,
		commandType: () => hc,
		create: () => Tp
	});
	const hc = "tab_browser_auth_apply_credential", mc = n({
		browser_id: i(),
		tab_id: i(),
		id: i().min(1).max(128)
	}), xp = n({ status: Bt.or(T("unknown")) });
	function Tp(e) {
		return new h(hc, mc, e);
	}
	var $p = u({
		PayloadSchema: () => fc,
		ResultSchema: () => _c,
		commandType: () => pc,
		create: () => yc
	});
	const pc = "tab_browser_auth_request_credentials", kp = G("type", [n({
		type: T("username_password"),
		usernameType: b([
			"email",
			"phone",
			"username"
		]),
		element_index: d()
	}), n({
		type: T("otp"),
		otpHandle: i().min(1).max(16384)
	})]), fc = n({
		browser_id: i(),
		tab_id: i(),
		request: kp
	}), _c = G("status", [n({
		status: T("ready"),
		handle: i().min(1).max(16384)
	}), n({ status: b([
		"declined",
		"cancelled",
		"unavailable",
		"expired",
		"origin_changed",
		"page_changed",
		"locator_invalid"
	]) })]);
	function yc(e) {
		return new h(pc, fc, e);
	}
	var Rp = u({
		PayloadSchema: () => wc,
		ResultSchema: () => gc,
		commandType: () => bc,
		create: () => vc
	});
	const bc = "tab_browser_auth_fill_credentials", wc = n({
		handle: i(),
		fields: g(n({
			element_index: d(),
			label: b([
				"username",
				"email",
				"phone",
				"password",
				"otp",
				"other"
			])
		})),
		submit: n({ element_index: d() }).optional()
	}).extend({
		browser_id: i(),
		tab_id: i()
	}), gc = Ue.extend({ status: Ue.shape.status.or(T("submission_timed_out")) });
	function vc(e) {
		return new h(bc, wc, e);
	}
	var Cp = u({
		ApplyCredential: () => Sp,
		FillCredentials: () => Rp,
		Handoff: () => vp,
		RequestCredentials: () => $p
	});
	const Ip = {
		id: "browserAuth",
		description: "MUST read its documentation before the first interaction with any authentication or sign-in flow required for the task. Covers method selection, secure user-provided credentials, and post-authentication verification and recovery."
	};
	var Sc = class extends ee {
		constructor({ browserId: e, documentation: t, info: a, tabId: r, transport: s }) {
			super(s, e, r, t, a);
		}
		async request(e) {
			const a = uc({
				...Pp(e, {
					browserId: this.browserId,
					tabId: this.tabId
				}),
				browser_id: this.browserId,
				tab_id: this.tabId
			});
			a.parse();
			const r = await this.transport.send({ command: a });
			return Ue.parse(r);
		}
		async requestCredentials(e) {
			const t = yc({
				browser_id: this.browserId,
				tab_id: this.tabId,
				request: e
			});
			return t.parse(), _c.parse(await this.transport.send({ command: t }));
		}
		async fillCredentials(e) {
			const t = vc({
				...e,
				browser_id: this.browserId,
				tab_id: this.tabId
			});
			return gc.parse(await this.transport.send({ command: t }));
		}
	};
	const xc = te({
		capability: Sc,
		info: Ip
	});
	function Pp(e, t) {
		const a = {
			origin: e.origin,
			account_identifier: e.account_identifier,
			otpHandle: e.otpHandle,
			fields: e.fields.map((r) => {
				const s = {
					id: r.id,
					label: r.label,
					type: r.type,
					required: r.required,
					selector: jt(r.selector, t)
				};
				return r.autocomplete !== void 0 && (s.autocomplete = r.autocomplete), s;
			}),
			...e.qr_code === !0 ? { qr_code: !0 } : {}
		};
		return e.options != null && (a.options = e.options.map((r) => ({
			id: r.id,
			label: r.label,
			...r.field_ids == null ? {} : { field_ids: r.field_ids },
			...r.selector == null ? {} : { selector: jt(r.selector, t) }
		}))), e.submit != null && (a.submit = {
			action: e.submit.action,
			selector: jt(e.submit.selector, t)
		}), a;
	}
	function jt(e, t) {
		if (typeof e == "string") return e;
		if (!(e instanceof _e)) throw new Error("browserAuth selector must be a string or PlaywrightLocator");
		const a = _e.browserAuthSelector(e);
		if (a.browserId !== t.browserId || a.tabId !== t.tabId) throw new Error("browserAuth selector locator must belong to this tab");
		return a.selector;
	}
	const Tc = b([
		"font",
		"image",
		"pdf",
		"script",
		"stylesheet",
		"video",
		"other"
	]), $c = b([
		"font",
		"image",
		"pdf",
		"stylesheet",
		"video"
	]), Ep = n({
		kind: b([
			"attribute",
			"computedStyle",
			"resource"
		]),
		nodeId: d().int().positive().optional(),
		property: i().optional()
	}), Ap = n({
		id: i(),
		kind: Tc,
		name: i(),
		sources: g(Ep),
		url: i()
	}), Op = n({
		id: i(),
		markup: i(),
		name: i()
	}), Np = n({
		assets: g(Ap),
		id: i(),
		inlineSvgs: g(Op),
		pageUrl: i().nullable(),
		summary: n({
			byKind: me(Tc, d().int().nonnegative()),
			inlineSvgCount: d().int().nonnegative(),
			totalCount: d().int().nonnegative()
		})
	}), Mp = n({
		assetIds: g(i()).optional(),
		inventoryId: i(),
		kinds: g($c).optional()
	}), Dp = n({
		contentType: i().nullable(),
		id: i(),
		kind: $c,
		name: i(),
		path: i(),
		url: i()
	}), Bp = n({
		contentType: i().nullable(),
		id: i(),
		name: i(),
		reason: i(),
		url: i()
	}), jp = n({
		assets: g(Dp),
		directoryPath: i(),
		failures: g(Bp),
		manifestPath: i(),
		summary: n({
			downloadedCount: d().int().nonnegative(),
			elapsedMs: d().nonnegative(),
			failedCount: d().int().nonnegative(),
			requestedCount: d().int().nonnegative()
		})
	});
	var Lp = u({
		PayloadSchema: () => Rc,
		ResultSchema: () => Cc,
		commandType: () => kc,
		create: () => Ic
	});
	const kc = "tab_page_assets_bundle", Rc = Mp.extend({
		browser_id: i(),
		tab_id: i()
	}), Cc = jp;
	function Ic(e) {
		return new h(kc, Rc, e);
	}
	var qp = u({
		PayloadSchema: () => Ec,
		ResultSchema: () => Ac,
		commandType: () => Pc,
		create: () => Oc
	});
	const Pc = "tab_page_assets_list", Ec = n({
		browser_id: i(),
		tab_id: i()
	}), Ac = Np;
	function Oc(e) {
		return new h(Pc, Ec, e);
	}
	var Zp = u({
		Bundle: () => Lp,
		List: () => qp
	});
	const Up = {
		id: "pageAssets",
		description: "List assets already observed in the current page state and bundle selected assets into a temporary local artifact."
	};
	var Nc = class extends ee {
		constructor({ browserId: e, documentation: t, info: a, tabId: r, transport: s }) {
			super(s, e, r, t, a);
		}
		async list() {
			const e = await this.transport.send({ command: Oc({
				browser_id: this.browserId,
				tab_id: this.tabId
			}) });
			return Ac.parse(e);
		}
		async bundle(e) {
			const t = await this.transport.send({ command: Ic({
				...e,
				browser_id: this.browserId,
				tab_id: this.tabId
			}) });
			return Cc.parse(t);
		}
	};
	const Mc = te({
		capability: Nc,
		info: Up
	}), Dc = {
		id: "webmcp",
		description: "Fetch page-defined WebMCP tools bound to the current document, then call them through the returned object."
	};
	function Bc(e) {
		return {
			name: e.name,
			call_name: e.call_name,
			...e.title == null ? {} : { title: e.title },
			...e.description == null ? {} : { description: e.description },
			inputSchema: e.input_schema,
			...e.annotations == null ? {} : { annotations: e.annotations },
			...e.origin == null ? {} : { origin: e.origin },
			...e.pageUrl == null ? {} : { pageUrl: e.pageUrl }
		};
	}
	var jc = class extends ee {
		constructor({ browserId: e, documentation: t, info: a, tabId: r, transport: s }) {
			super(s, e, r, t, a);
		}
		async fetchTools() {
			const e = xr.parse(await this.transport.send({ command: $r({
				browser_id: this.browserId,
				tab_id: this.tabId
			}) })), t = e.tools.map(Bc), a = new Map(e.tools.map((s) => [s.call_name, s])), r = Fp(t);
			return Object.freeze({
				description: () => r,
				call: async (s, o, c) => {
					const l = s.trim(), p = a.get(l);
					if (p == null) throw new Error(\`WebMCP tool \${JSON.stringify(l)} is not available in this snapshot. Call fetchTools() again.\`);
					return (await this.transport.send({ command: Cr({
						browser_id: this.browserId,
						tab_id: this.tabId,
						tool_name: p.name,
						tool_description: p.description,
						tool_title: p.title,
						registration_id: p.registration_id,
						input: o,
						...c?.timeoutMs == null ? {} : { timeout_ms: c.timeoutMs }
					}) })).result;
				}
			});
		}
	};
	function Fp(e) {
		return e.length === 0 ? "No WebMCP tools are available in this document." : [
			"WebMCP tools available in this document:",
			JSON.stringify(e.map(({ call_name: t, ...a }) => ({
				...a,
				name: t
			})), null, 2),
			"Call tools.call(name, input) to invoke one."
		].join(\`
\`);
	}
	const Lc = te({
		capability: jc,
		info: Dc
	}), Vp = {
		id: "siwc",
		description: "Detect possible Sign in with ChatGPT controls and authenticate the user. Read its documentation before authenticating with the current account."
	};
	var qc = class extends ee {
		constructor({ browserId: e, documentation: t, info: a, tabId: r, transport: s }) {
			super(s, e, r, t, a);
		}
		async detect() {
			return await this.transport.send({ command: er({
				browser_id: this.browserId,
				tab_id: this.tabId
			}) });
		}
		async inspectOutcome() {
			return await this.transport.send({ command: rr({
				browser_id: this.browserId,
				tab_id: this.tabId
			}) });
		}
		async authenticate(e = {}) {
			const t = Ya({
				...e,
				browser_id: this.browserId,
				tab_id: this.tabId
			});
			return t.parse(), await this.transport.send({ command: t });
		}
	};
	const Zc = te({
		capability: qc,
		info: Vp
	}), Uc = [
		rc,
		Lo,
		zo,
		xc,
		Mc,
		Lc,
		Zc
	], Wp = Hp(Uc), zp = ({ browserId: e, capabilities: t, documentation: a, tabId: r, transport: s }) => {
		const o = {};
		for (const c of t ?? []) {
			const l = Wp.get(c.id);
			l != null && Object.assign(o, { [c.id]: l({
				browserId: e,
				documentation: a,
				info: c,
				tabId: r,
				transport: s
			}) });
		}
		return new Eo(o);
	};
	function Hp(e) {
		return new Map(e.map((t) => [t.id, t.create]));
	}
	var Fe = class {
		constructor({ browserId: e, dialogId: t, tabId: a, transport: r, type: s }) {
			this.browserId = e, this.dialogId = t, this.tabId = a, this.transport = r, this.type = s;
		}
		async dismiss() {
			await this.transport.send({ command: De({
				action: "dismiss",
				browser_id: this.browserId,
				dialog_id: this.dialogId,
				tab_id: this.tabId
			}) });
		}
	}, Fc = class extends Fe {
		constructor(e) {
			super({
				...e,
				type: "alert"
			});
		}
	}, Vc = class extends Fe {
		constructor(e) {
			super({
				...e,
				type: "beforeunload"
			});
		}
	}, Wc = class extends Fe {
		constructor(e) {
			super({
				...e,
				type: "confirm"
			});
		}
		async accept() {
			await this.transport.send({ command: De({
				action: "accept",
				browser_id: this.browserId,
				dialog_id: this.dialogId,
				tab_id: this.tabId
			}) });
		}
	}, zc = class extends Fe {
		constructor(e) {
			super({
				...e,
				type: "prompt"
			});
		}
		async accept(e) {
			if (typeof e != "string") throw new Error("prompt.accept requires text");
			await this.transport.send({ command: De({
				action: "accept",
				browser_id: this.browserId,
				dialog_id: this.dialogId,
				prompt_text: e,
				tab_id: this.tabId
			}) });
		}
	}, Ve = class {
		#e;
		#t;
		constructor({ browserId: e, capabilities: t, documentation: a, transport: r, tabPayload: s = {} }) {
			if (!s.id) throw new Error("Tab requires an id");
			this.#e = e, this.#t = r, this.id = s.id, this.windowId = s.windowId, this.playwright = new xo({
				browserId: e,
				tabId: this.id,
				transport: this.#t
			}), this.dom_cua = new To({
				browserId: e,
				tabId: this.id,
				transport: this.#t
			}), this.cua = new ko({
				browserId: e,
				tabId: this.id,
				transport: this.#t
			}), this.ax = new Ro({
				browserId: e,
				tabId: this.id,
				transport: this.#t
			}), this.content = new Co({
				browserId: e,
				tabId: this.id,
				transport: this.#t
			}), this.clipboard = new Io({
				browserId: e,
				tabId: this.id,
				transport: this.#t
			}), this.dev = new Po({
				browserId: e,
				tabId: this.id,
				transport: this.#t
			}), this.capabilities = zp({
				browserId: this.#e,
				capabilities: t,
				documentation: a,
				tabId: this.id,
				transport: this.#t
			});
		}
		async goto(e, t) {
			if (!e) throw new Error("tab.goto requires a url");
			if (this.#r(), !this.id) throw new Error("tab.goto requires a tab id");
			await this.#t.send({ command: Er({
				browser_id: this.#e,
				tab_id: this.id,
				url: e,
				...t?.prepareAccessibility ? { prepare_accessibility: !0 } : {}
			}) });
		}
		async markHandoff() {
			await this.#a("handoff");
		}
		async markDeliverable() {
			await this.#a("deliverable");
		}
		async requestUserTakeover(e) {
			await this.#t.send({ command: Ha({
				browser_id: this.#e,
				tab_id: this.id,
				reason: e
			}) });
		}
		async back() {
			this.#r(), await this.#t.send({ command: ft({
				browser_id: this.#e,
				tab_id: this.id
			}) });
		}
		async forward() {
			this.#r(), await this.#t.send({ command: _t({
				browser_id: this.#e,
				tab_id: this.id
			}) });
		}
		async reload() {
			this.#r(), await this.#t.send({ command: jr({
				browser_id: this.#e,
				tab_id: this.id
			}) });
		}
		async close() {
			this.#r(), await this.#t.send({ command: La({
				browser_id: this.#e,
				tab_id: this.id
			}) });
		}
		async screenshot(e = {}) {
			this.#r();
			const t = {
				browser_id: this.#e,
				tab_id: this.id,
				fullPage: e.fullPage
			};
			if (e.clip) {
				const { x: a, y: r, width: s, height: o } = e.clip;
				if (typeof a != "number" || typeof r != "number" || typeof s != "number" || typeof o != "number") throw new Error("tab.screenshot clip requires x, y, width, and height");
				t.cropX = a, t.cropY = r, t.cropWidth = s, t.cropHeight = o;
			}
			return je((await this.#t.send({ command: As(t) })).data);
		}
		async title() {
			return (await this.#s()).title;
		}
		async url() {
			return (await this.#s()).url;
		}
		async getJsDialog() {
			this.#r();
			const e = (await this.#t.send({ command: is({
				browser_id: this.#e,
				tab_id: this.id
			}) })).dialog;
			if (e != null) return Gp({
				browserId: this.#e,
				dialogId: e.id,
				tabId: this.id,
				transport: this.#t,
				type: e.type
			});
		}
		async #a(e) {
			this.#r(), await this.#t.send({ command: Fa({
				browser_id: this.#e,
				tab_id: this.id,
				status: e
			}) });
		}
		#r() {
			if (!this.#t) throw new Error("Tab is not bound to a transport");
		}
		async #s() {
			return this.#r(), await this.#t.send({ command: mt({
				browser_id: this.#e,
				tab_id: this.id
			}) });
		}
	};
	function Gp({ browserId: e, dialogId: t, tabId: a, transport: r, type: s }) {
		switch (s) {
			case "alert": return new Fc({
				browserId: e,
				dialogId: t,
				tabId: a,
				transport: r
			});
			case "beforeunload": return new Vc({
				browserId: e,
				dialogId: t,
				tabId: a,
				transport: r
			});
			case "confirm": return new Wc({
				browserId: e,
				dialogId: t,
				tabId: a,
				transport: r
			});
			case "prompt": return new zc({
				browserId: e,
				dialogId: t,
				tabId: a,
				transport: r
			});
		}
	}
	var Hc = u({
		PayloadSchema: () => We,
		ResultSchema: () => Gc,
		commandType: () => Lt,
		create: () => Jc
	});
	const Lt = "browser_management_call", We = n({
		args: g(F()),
		browser_id: i(),
		method: i(),
		namespace: i()
	}), Gc = n({ value: F() });
	function Jc(e) {
		return new h(Lt, We, e);
	}
	var Kc = u({
		AuditChangeSchema: () => Xc,
		PayloadSchema: () => Yc,
		ResultSchema: () => Qc,
		commandType: () => qt,
		create: () => ed
	});
	const qt = "browser_management_get_audit_trail", Yc = We.pick({ browser_id: !0 }), Xc = We.omit({ browser_id: !0 }).extend({
		before: n({
			bookmarks: g(n({
				id: i(),
				index: d().optional(),
				parentId: i().optional(),
				title: i(),
				url: i().optional()
			})),
			tabLayout: n({
				groups: g(n({
					collapsed: v(),
					color: i(),
					id: d(),
					title: i().optional(),
					windowId: d()
				})),
				tabs: g(n({
					autoDiscardable: v(),
					groupId: d(),
					id: d(),
					index: d(),
					pinned: v(),
					url: i().optional(),
					windowId: d()
				}))
			}),
			windows: g(n({
				focused: v(),
				height: d().optional(),
				id: d(),
				left: d().optional(),
				state: i().optional(),
				top: d().optional(),
				width: d().optional()
			}))
		}).partial(),
		createdAt: d(),
		result: he([d(), n({ id: i() })]).optional()
	}), Qc = n({ changes: g(Xc) });
	function ed(e) {
		return new h(qt, Yc, e);
	}
	var Jp = u({
		Call: () => Hc,
		GetAuditTrail: () => Kc,
		commands: () => Kp
	});
	const Kp = {
		[Lt]: Hc,
		[qt]: Kc
	}, Yp = {
		id: "management",
		description: "Organize windows, tabs, tab groups, and bookmarks. Use only for user-requested browser organization."
	};
	var td = class extends It {
		constructor({ browserId: e, documentation: t, info: a, transport: r }) {
			super(r, e, t, a), this.windows = this.createNamespace("windows"), this.tabs = this.createNamespace("tabs"), this.tabGroups = this.createNamespace("tabGroups"), this.bookmarks = this.createNamespace("bookmarks");
		}
		async getAuditTrail() {
			const e = await this.transport.send({ command: ed({ browser_id: this.browserId }) });
			return Qc.parse(e);
		}
		async invoke(e, t, ...a) {
			const r = await this.transport.send({ command: Jc({
				args: a,
				browser_id: this.browserId,
				method: t,
				namespace: e
			}) });
			return Gc.parse(r).value;
		}
		createNamespace(e) {
			return new Proxy({}, { get: (t, a) => {
				if (!(typeof a != "string" || a === "then" || a === "toJSON" || a in Object.prototype)) return (...r) => this.invoke(e, a, ...r);
			} });
		}
	};
	const ad = Pt({
		capability: td,
		info: Yp
	});
	var rd = u({
		PayloadSchema: () => sd,
		ResultSchema: () => id,
		commandType: () => Zt,
		create: () => nd
	});
	const Zt = "browser_visibility_get", sd = n({ browser_id: i() }), id = n({ visible: v() });
	function nd(e) {
		return new h(Zt, sd, e);
	}
	var od = u({
		PayloadSchema: () => cd,
		ResultSchema: () => dd,
		commandType: () => Ut,
		create: () => ld
	});
	const Ut = "browser_visibility_set", cd = n({
		browser_id: i(),
		visible: v()
	}), dd = n({});
	function ld(e) {
		return new h(Ut, cd, e);
	}
	var Xp = u({
		Get: () => rd,
		Set: () => od,
		commands: () => Qp
	});
	const Qp = {
		[Zt]: rd,
		[Ut]: od
	}, ef = {
		id: "visibility",
		description: "Use to show or hide the browser to the user, and to determine the browser's current visibility. Keep browser work in the background unless the user asks to see it or live viewing is useful. When the browser should be visible, call set(true)."
	};
	var ud = class extends It {
		constructor({ browserId: e, documentation: t, info: a, transport: r }) {
			super(r, e, t, a);
		}
		async set(e) {
			const t = await this.transport.send({ command: ld({
				browser_id: this.browserId,
				visible: e
			}) });
			dd.parse(t);
		}
		async get() {
			const e = await this.transport.send({ command: nd({ browser_id: this.browserId }) });
			return id.parse(e).visible;
		}
	};
	const hd = Pt({
		capability: ud,
		info: ef
	});
	var md = u({
		PayloadSchema: () => pd,
		ResultSchema: () => fd,
		commandType: () => Ft,
		create: () => _d
	});
	const Ft = "browser_viewport_reset", pd = n({ browser_id: i() }), fd = n({});
	function _d(e) {
		return new h(Ft, pd, e);
	}
	var yd = u({
		PayloadSchema: () => bd,
		ResultSchema: () => wd,
		commandType: () => Vt,
		create: () => gd
	});
	const Vt = "browser_viewport_set", bd = n({
		browser_id: i(),
		height: d().int().positive(),
		width: d().int().positive()
	}), wd = n({});
	function gd(e) {
		return new h(Vt, bd, e);
	}
	var tf = u({
		Reset: () => md,
		Set: () => yd,
		commands: () => af
	});
	const af = {
		[Ft]: md,
		[Vt]: yd
	}, rf = {
		id: "viewport",
		description: "Controls an explicit browser viewport override for responsive or device-size testing. Use it when a task calls for specific dimensions or breakpoint validation; otherwise leave it unset so the browser uses its normal viewport. Reset temporary overrides before finishing unless the user asked to keep them."
	};
	var vd = class extends It {
		constructor({ browserId: e, documentation: t, info: a, transport: r }) {
			super(r, e, t, a);
		}
		async set(e) {
			const t = await this.transport.send({ command: gd({
				browser_id: this.browserId,
				...e
			}) });
			wd.parse(t);
		}
		async reset() {
			const e = await this.transport.send({ command: _d({ browser_id: this.browserId }) });
			fd.parse(e);
		}
	};
	const Sd = Pt({
		capability: vd,
		info: rf
	}), xd = [
		ad,
		hd,
		Sd
	], sf = of(xd), nf = ({ browserId: e, capabilities: t, documentation: a, transport: r }) => {
		const s = {};
		for (const o of t ?? []) {
			const c = sf.get(o.id);
			c != null && (s[o.id] = c({
				browserId: e,
				documentation: a,
				info: o,
				transport: r
			}));
		}
		return new Eo(s);
	};
	function of(e) {
		return new Map(e.map((t) => [t.id, t.create]));
	}
	var Wt = class {
		#e;
		#t;
		#a;
		constructor({ capabilities: e, onBrowserUsed: t, supportsWindowSelection: a = !1, transport: r, browserId: s }) {
			this.#e = s, this.#t = t, this.#a = r, this.browserId = s;
			const o = new vt(r);
			this.capabilities = nf({
				browserId: s,
				capabilities: e?.browser,
				documentation: o,
				transport: r
			});
			const c = (l) => new Ve({
				browserId: s,
				capabilities: e?.tab,
				documentation: o,
				transport: r,
				tabPayload: l
			});
			this.tabs = new lo({
				browserId: s,
				createTab: c,
				supportsWindowSelection: a,
				transport: r
			}), this.user = new uo({
				browserId: s,
				createTab: c,
				transport: r
			});
		}
		async documentation() {
			return this.#t?.(), await this.#a.send({ command: Ta({ browser_id: this.browserId }) });
		}
		async listWindows() {
			const { windows: e } = await this.#a.send({ command: yr({ browser_id: this.#e }) });
			return e;
		}
		async history(e = {}) {
			if (e === null || Array.isArray(e) || typeof e != "object") throw new Error("browser.history expects an options object");
			const t = { browser_id: this.#e }, a = cf(e.queries), r = df(e.limit), s = Td(e.from, "from"), o = Td(e.to, "to");
			return a !== void 0 && (t.queries = a), r !== void 0 && (t.limit = r), s !== void 0 && (t.from = s), o !== void 0 && (t.to = o), (await this.#a.send({ command: Yr(t) })).items;
		}
		async nameSession(e) {
			const t = e.trim();
			if (!t) throw new Error("browser.nameSession requires a name");
			await this.#a.send({ command: cr({
				browser_id: this.browserId,
				name: t
			}) });
		}
	};
	const Td = (e, t) => {
		if (e == null) return;
		const a = e instanceof Date ? e : new Date(e);
		if (Number.isNaN(a.getTime())) throw new Error(\`browser.history received an invalid \${t} date\`);
		return a.toISOString();
	}, cf = (e) => {
		if (e == null) return;
		if (!Array.isArray(e) || e.length === 0) throw new Error("browser.history received invalid queries");
		const t = [];
		for (const a of e) {
			if (typeof a != "string") throw new Error("browser.history received invalid queries");
			t.push(a);
		}
		return t;
	}, df = (e) => {
		if (e != null) {
			if (!Number.isInteger(e) || e <= 0) throw new Error("browser.history received an invalid limit");
			return e;
		}
	};
	var lf = u({ Report: () => Ym }), $d = class {
		constructor({ executeAgentCommand: e, displaySideEffect: t } = {}) {
			if (typeof e != "function") throw new Error("FunctionAgentTransport requires an executeAgentCommand function");
			this.executeAgentCommand = e, this.displaySideEffect = t ?? mf;
		}
		async display(e) {
			await this.displaySideEffect(e);
		}
		async send({ command: e, timeoutMs: t }) {
			const a = e.toJSON(), r = await uf(await this.executeAgentCommand({
				...a,
				client_timeout_ms: typeof t == "number" && t > 0 ? t : void 0
			}), this.displaySideEffect);
			if (r == null) throw new Error("transport send returned empty response");
			return r;
		}
	};
	const uf = async (e, t) => {
		const a = hf.safeParse(e);
		if (!a.success) return e;
		for (const o of a.data.side_effects) await t(o);
		const { side_effects: r, ...s } = a.data;
		return s;
	}, hf = n({ side_effects: g(i()) }).passthrough(), mf = async (e) => {
		const t = globalThis.display;
		if (typeof t == "function") {
			await t(e);
			return;
		}
		console.log(e);
	};
	var pf = u({
		AXAPI: () => Ro,
		Agent: () => co,
		AlertDialog: () => Fc,
		AtlasCommand: () => h,
		BeforeUnloadDialog: () => Vc,
		BotDetectionEvidenceSchema: () => Oo,
		Browser: () => Wt,
		BrowserAuthTabCapability: () => Sc,
		BrowserManagementCommands: () => Jp,
		BrowserUser: () => uo,
		BrowserViewportCommands: () => tf,
		BrowserVisibilityCommands: () => Xp,
		Browsers: () => oo,
		BrowsingIssueTabCapability: () => jo,
		CUAAPI: () => ko,
		CdpTabCapability: () => ac,
		CheckoutTabCapability: () => Wo,
		Commands: () => Lm,
		ConfirmDialog: () => Wc,
		ConfirmedBotReasonSchema: () => Et,
		ContentAPI: () => Co,
		Documentation: () => vt,
		DomCUAAPI: () => To,
		FunctionAgentTransport: () => $d,
		ManagementBrowserCapability: () => td,
		PageAssetsTabCapability: () => Nc,
		PlaywrightAPI: () => xo,
		PlaywrightDownload: () => vo,
		PlaywrightFileChooser: () => So,
		PlaywrightFrameLocator: () => go,
		PlaywrightLocator: () => _e,
		PromptDialog: () => zc,
		SiwcAuthenticateOptionsSchema: () => Ga,
		SiwcCandidateSchema: () => pe,
		SiwcDetectionResultSchema: () => Oe,
		SiwcTabCapability: () => qc,
		SiwcTargetSchema: () => pt,
		Tab: () => Ve,
		TabBrowserAuthCommands: () => Cp,
		TabBrowsingIssueCommands: () => lf,
		TabCdpCommands: () => mp,
		TabCheckoutCommands: () => op,
		TabClipboardAPI: () => Io,
		TabDevAPI: () => Po,
		TabPageAssetsCommands: () => Zp,
		TabWebMcpCapability: () => jc,
		Tabs: () => lo,
		ViewportBrowserCapability: () => vd,
		VisibilityBrowserCapability: () => ud,
		browserAuthTabCapabilityDefinition: () => xc,
		browserCapabilityDefinitions: () => xd,
		browsingIssueTabCapabilityDefinition: () => Lo,
		cdpTabCapabilityDefinition: () => rc,
		checkoutTabCapabilityDefinition: () => zo,
		generateRequestId: () => qm,
		hasErrorMessage: () => Zm,
		isPlainObject: () => po,
		isRegExp: () => Le,
		managementBrowserCapabilityDefinition: () => ad,
		pageAssetsTabCapabilityDefinition: () => Mc,
		siwcTabCapabilityDefinition: () => Zc,
		tabCapabilityDefinitions: () => Uc,
		toWebMcpToolDescriptor: () => Bc,
		viewportBrowserCapabilityDefinition: () => Sd,
		visibilityBrowserCapabilityDefinition: () => hd,
		webMcpTabCapabilityDefinition: () => Lc,
		webMcpTabCapabilityInfo: () => Dc
	});
	function ff({ apiManifest: e, browserInfo: t, disabledMemberIds: a }) {
		const r = new Set(a);
		for (const [s, o] of Object.entries(e.interfaces)) for (const [c, l] of Object.entries(o)) {
			const p = \`\${s}.\${c}\`;
			(t.apiSupportOverrides?.[p] ?? l.unsupportedByDefaultIn?.includes(t.type) !== !0) || r.add(p);
		}
		return r;
	}
	var _f = class {
		apiManifest;
		disabledMemberIds;
		view;
		constructor({ apiManifest: e, decorateTab: t, disabledMemberIds: a }) {
			this.apiManifest = e, this.disabledMemberIds = a, this.view = yf(e, t);
		}
		createBrowser = ({ browserInfo: e, onBrowserUsed: t, transport: a }) => {
			const r = ff({
				apiManifest: this.apiManifest,
				browserInfo: e,
				disabledMemberIds: this.disabledMemberIds
			});
			return this.view(new Wt({
				browserId: e.id,
				capabilities: e.capabilities,
				onBrowserUsed: t,
				supportsWindowSelection: e.apiSupportOverrides?.["Browser.listWindows"] === !0 && !r.has("Browser.listWindows"),
				transport: a
			}), r);
		};
		wrapAgent(e) {
			return this.view(e, this.disabledMemberIds);
		}
		createAgent({ displaySideEffect: e, executeAgentCommand: t }) {
			return this.wrapAgent(new co({
				createBrowser: this.createBrowser,
				transport: new $d({
					displaySideEffect: e,
					executeAgentCommand: t
				})
			}));
		}
	};
	function yf(e, t) {
		const a = /* @__PURE__ */ new WeakMap(), r = Object.keys(e.interfaces).map((s) => {
			const o = Reflect.get(pf, s);
			if (!bf(o)) throw new Error(\`Browser API interface has no runtime type: \${s}\`);
			return [o, s];
		});
		return (s, o) => {
			const c = /* @__PURE__ */ new WeakMap(), l = (f) => {
				if (f == null || typeof f != "object") return f;
				return a.get(f) ?? (Array.isArray(f) ? f.map(l) : po(f) ? Object.fromEntries(Object.entries(f).map(([E, N]) => [E, l(N)])) : f);
			}, p = (f, C = !1) => {
				if (f == null || typeof f != "object" || a.has(f)) return f;
				if (f instanceof Promise) {
					const P = f.then(p);
					return P.catch(() => {}), P;
				}
				if (Array.isArray(f)) return f.map((P) => p(P));
				const E = r.find(([P]) => f instanceof P)?.[1];
				if (E == null && !C) return f;
				const N = c.get(f);
				if (N != null) return N;
				const ae = (P) => typeof P != "string" || !o.has(\`\${E}.\${P}\`), Cd = /* @__PURE__ */ new Map(), be = new Proxy(f, {
					get(P, D) {
						if (!ae(D)) return;
						const L = Reflect.get(P, D, P);
						if (D === "constructor") return L;
						if (D === "capabilities" && (P instanceof Ve || P instanceof Wt)) return p(L, !0);
						if (typeof L != "function") return p(L);
						const Id = Cd.get(D);
						if (Id != null) return Id;
						const Pd = (...Nf) => p(Reflect.apply(L, P, Nf.map((Mf) => l(Mf))));
						return Cd.set(D, Pd), Pd;
					},
					getOwnPropertyDescriptor(P, D) {
						if (!ae(D)) return;
						const L = Reflect.getOwnPropertyDescriptor(P, D);
						return L == null || !("value" in L) ? L : {
							...L,
							value: p(L.value)
						};
					},
					has(P, D) {
						return ae(D) && Reflect.has(P, D);
					},
					ownKeys(P) {
						return Reflect.ownKeys(P).filter(ae);
					}
				});
				return c.set(f, be), a.set(be, f), be instanceof Ve && t?.(be), be;
			};
			return p(s);
		};
	}
	function bf(e) {
		return typeof e == "function" && e.prototype != null;
	}
	function wf({ apiManifest: e, decorateTab: t, disabledMemberIds: a, displayBridge: r, executeAgentCommand: s }) {
		return new _f({
			apiManifest: e,
			decorateTab: t,
			disabledMemberIds: a
		}).createAgent({
			displaySideEffect: Ud({
				displayBridge: r,
				displayTruncateMaxChars: 1e5
			}),
			executeAgentCommand: s
		});
	}
	Object.freeze(["http:", "https:"]);
	const gf = 4, vf = 4096, Sf = 8192;
	function ye(e, t = "Browser operation failed") {
		const a = j(e, "message");
		if (typeof a == "string") return a;
		try {
			return String(e);
		} catch {
			return t;
		}
	}
	function xf(e) {
		return typeof e == "string" && /^[A-Za-z0-9][A-Za-z0-9._:-]{0,255}$/.test(e) ? e : void 0;
	}
	function Tf(e) {
		const t = j(e, "reason"), a = j(e, "stage");
		if (t !== "browser_connect_failed" && t !== "browser_connection_lost" && t !== "cdp_connect_failed" && t !== "cdp_connection_lost" && t !== "cdp_operation_timeout" && t !== "cdp_renderer_crashed" && t !== "cdp_command_timeout" && t !== "chrome_debugger_attach_failed" && t !== "chrome_debugger_detached" && t !== "chrome_cdp_command_timeout" || a !== "connect" && a !== "prepare" && a !== "command") return;
		const r = {
			reason: t,
			stage: a
		};
		for (const s of [
			"browser_command_id",
			"cdp_connection_id",
			"browser_instance_id"
		]) {
			const o = xf(j(e, s));
			o != null && (r[s] = o);
		}
		return r;
	}
	function $f(e) {
		const t = /* @__PURE__ */ new Set(), a = (r, s) => {
			t.add(r);
			const o = kf(r, "truncated_fields"), c = (E, N, ae) => {
				if (typeof N == "string") return N.length > ae && o.add(E), N.slice(0, ae);
			}, l = j(r, "cause"), p = j(r, "code"), f = {
				name: c("name", j(r, "name"), 128),
				message: c("message", ye(r), vf) ?? "Browser operation failed",
				stack: c("stack", j(r, "stack"), Sf),
				code: typeof p == "string" ? c("code", p, 128) : Cf(p)
			}, C = j(r, "cause_omitted");
			return (C === "depth_limit" || C === "cycle") && (f.cause_omitted = C), l !== void 0 && (t.has(l) ? f.cause_omitted = "cycle" : s + 1 >= gf ? f.cause_omitted = "depth_limit" : f.cause = a(l, s + 1)), o.size > 0 && (f.truncated_fields = [...o]), f;
		};
		return a(e, 0);
	}
	function kf(e, t) {
		const a = /* @__PURE__ */ new Set(), r = j(e, t);
		for (let s = 0; s < 4; s += 1) {
			const o = j(r, String(s));
			(o === "name" || o === "message" || o === "stack" || o === "code") && a.add(o);
		}
		return a;
	}
	function j(e, t) {
		if (!(e == null || typeof e != "object")) try {
			return Reflect.get(e, t);
		} catch {
			return;
		}
	}
	function Rf(e, t) {
		return typeof e == "string" ? e.slice(0, t) : void 0;
	}
	function Cf(e) {
		return typeof e == "number" && Number.isFinite(e) ? e : Rf(e, 128);
	}
	(function(e) {
		return e.Default = "", e.DisabledForLocalTesting = "disabled-for-local-testing", e.GaasBrowserEnvironment = "gaas-browser-environment", e;
	})({}).Default;
	new TextEncoder();
	const ze = {
		distribution: "chrome-web-store",
		extensionIds: ["lfkehkpjohcoelkpembgemeipeppanef"],
		outputModes: [],
		releaseChannel: "beta",
		signingIdentity: null,
		storeUrl: "https://chromewebstore.google.com/detail/codex/lfkehkpjohcoelkpembgemeipeppanef"
	}, kd = {
		distribution: "chrome-web-store",
		extensionIds: ["hehggadaopoacecdllhhajmbjkdcmajg"],
		outputModes: [],
		releaseChannel: "stable",
		signingIdentity: null,
		storeUrl: "https://chromewebstore.google.com/detail/chatgpt/hehggadaopoacecdllhhajmbjkdcmajg"
	}, Rd = {
		distribution: "microsoft-edge-add-ons",
		extensionIds: ["odlomjlbamekndcpllcnffbgeohgkmjh"],
		outputModes: [],
		releaseChannel: "stable",
		signingIdentity: null,
		storeUrl: "https://microsoftedge.microsoft.com/addons/detail/odlomjlbamekndcpllcnffbgeohgkmjh"
	}, ce = {
		chrome: {
			dev: [
				{
					distribution: "local-development",
					extensionIds: [],
					outputModes: ["file"],
					releaseChannel: "dev",
					signingIdentity: "development"
				},
				{
					distribution: "managed-self-hosted",
					extensionIds: [],
					outputModes: ["file"],
					releaseChannel: "dev",
					signingIdentity: "development"
				},
				ze
			],
			internal: [{
				distribution: "managed-self-hosted",
				extensionIds: [],
				outputModes: ["file", "blobstore"],
				releaseChannel: "beta",
				signingIdentity: "beta"
			}, ze],
			prod: [{
				distribution: "managed-self-hosted",
				extensionIds: [],
				outputModes: ["file"],
				releaseChannel: "stable",
				signingIdentity: "stable"
			}, kd]
		},
		edge: {
			dev: [
				{
					distribution: "local-development",
					extensionIds: [],
					outputModes: ["file"],
					releaseChannel: "dev",
					signingIdentity: "development"
				},
				{
					distribution: "managed-self-hosted",
					extensionIds: [],
					outputModes: ["file"],
					releaseChannel: "dev",
					signingIdentity: "development"
				},
				ze
			],
			internal: [
				{
					distribution: "managed-self-hosted",
					extensionIds: [],
					outputModes: ["file", "blobstore"],
					releaseChannel: "beta",
					signingIdentity: "beta"
				},
				Rd,
				ze
			],
			prod: [
				{
					distribution: "managed-self-hosted",
					extensionIds: [],
					outputModes: ["file"],
					releaseChannel: "stable",
					signingIdentity: "stable"
				},
				Rd,
				kd
			]
		}
	};
	ce.chrome.dev, ce.chrome.internal, ce.chrome.prod;
	ce.edge.dev, ce.edge.internal, ce.edge.prod;
	var If = class {
		closed = !1;
		nextId = 1;
		pendingRequests = /* @__PURE__ */ new Map();
		requestHandlers = /* @__PURE__ */ new Map();
		eventHandlers = /* @__PURE__ */ new Map();
		constructor(e) {
			this.transport = e, this.transport.setMessageCallback((t) => {
				this.handleIncomingMessage(t).catch(() => {});
			}), this.transport.addCloseListener?.((t) => {
				this.closed = !0;
				let a = t ?? "transport closed before response";
				try {
					a = this.deserializeTransportError(t);
				} catch {}
				this.rejectPendingRequests(a);
			});
		}
		registerRequestHandlerObject(e, t) {
			[...Object.getOwnPropertyNames(e), ...Object.getOwnPropertyNames(Object.getPrototypeOf(e))].filter((a) => a !== "constructor" && typeof e[a] == "function").forEach((a) => {
				const r = e[a];
				if (!r) return;
				const s = r.bind(e);
				this.registerRequestHandler(a, t?.(a, s) ?? s);
			});
		}
		registerRequestHandler(e, t) {
			this.requestHandlers.set(e, t);
		}
		addEventListener(e, t) {
			const a = e.toString(), r = this.eventHandlers.get(a) ?? [];
			r.push(t), this.eventHandlers.set(a, r);
		}
		removeEventListener(e, t) {
			const a = e.toString(), r = this.eventHandlers.get(a) ?? [];
			this.eventHandlers.set(a, r.filter((s) => s !== t));
		}
		sendNotification(e, t) {
			this.transport.sendMessage({
				jsonrpc: "2.0",
				method: e,
				params: t
			});
		}
		sendRequest(e, t) {
			const a = this.nextId++;
			return new Promise((r, s) => {
				this.pendingRequests.set(a, {
					method: e.toString(),
					resolve: r,
					reject: s
				});
				try {
					this.transport.sendMessage({
						jsonrpc: "2.0",
						method: e.toString(),
						params: t,
						id: a
					});
				} catch (o) {
					this.pendingRequests.delete(a);
					let c = o;
					if (this.closed) try {
						c = this.deserializeClosedTransportError(o);
					} catch {}
					s(c);
				}
			});
		}
		deserializeError(e, t) {
			return ye(t, "Something went wrong") || "Something went wrong";
		}
		deserializeTransportError(e) {
			return e == null ? "transport closed before response" : ye(e, "transport closed before response");
		}
		deserializeClosedTransportError(e) {
			return e;
		}
		async handleIncomingMessage(e) {
			if ("method" in e) return this.handleIncomingRequest(e);
			if (e.id === void 0) return;
			const t = this.pendingRequests.get(e.id);
			if (t) {
				if (this.pendingRequests.delete(e.id), "error" in e) {
					let a = ye(e.error, "Something went wrong");
					try {
						a = this.deserializeError(t.method, e.error);
					} catch {}
					t.reject(a);
					return;
				}
				t.resolve(e.result);
			}
		}
		rejectPendingRequests(e) {
			for (const t of this.pendingRequests.values()) t.reject(e);
			this.pendingRequests.clear();
		}
		async handleIncomingRequest(e) {
			if (e.id === void 0) {
				(this.eventHandlers.get(e.method ?? "") ?? []).forEach((a) => a(e.params));
				return;
			}
			const t = this.requestHandlers.get(e.method ?? "");
			if (!t) {
				this.transport.sendMessage({
					jsonrpc: "2.0",
					id: e.id,
					error: {
						code: -1,
						message: \`No handler registered for method: \${e.method}\`
					}
				});
				return;
			}
			try {
				const a = await t(e.params);
				if (this.closed) return;
				this.transport.sendMessage({
					jsonrpc: "2.0",
					id: e.id,
					result: a
				});
			} catch (a) {
				if (this.closed) return;
				const r = {
					code: 1,
					message: ye(a)
				};
				try {
					if (a != null && typeof a == "object") {
						const o = Reflect.get(a, "metadata");
						o !== void 0 && (r.data = o);
						const c = o != null && typeof o == "object" ? Tf(Reflect.get(o, "browser_failure")) : void 0;
						if (c != null && o != null && typeof o == "object") {
							const l = {
								browser_failure: c,
								browser_error: $f(a)
							};
							r.data = l;
							try {
								r.data = {
									...o,
									...l
								};
							} catch {}
						}
					}
				} catch {}
				const s = {
					jsonrpc: "2.0",
					id: e.id,
					error: r
				};
				try {
					this.transport.sendMessage(s);
				} catch (o) {
					if (r.data === void 0 || this.closed) throw o;
					this.transport.sendMessage({
						jsonrpc: "2.0",
						id: e.id,
						error: {
							code: r.code,
							message: r.message
						}
					});
				}
			}
		}
	}, Pf = class extends If {
		constructor(e) {
			super(e), this.setup = this.setup.bind(this), this.execute = this.execute.bind(this), this.display = this.display.bind(this);
		}
		setup() {
			return this.sendRequest("setup");
		}
		execute(e) {
			return this.sendRequest("execute", e);
		}
		display(e) {
			return this.sendRequest("display", e);
		}
	}, Ef = class {
		closeListeners = /* @__PURE__ */ new Set();
		closed = !1;
		messageCallback;
		constructor(e) {
			this.port = e, this.port.onmessage = (t) => {
				this.messageCallback?.(t.data);
			}, this.port.onmessageerror = () => {
				this.finish(/* @__PURE__ */ new Error("JavaScript kernel agent port received invalid data"));
			}, this.port.start();
		}
		sendMessage(e) {
			if (this.closed) throw new Error("JavaScript kernel agent transport is closed");
			this.port.postMessage(e);
		}
		setMessageCallback(e) {
			this.messageCallback = e;
		}
		addCloseListener(e) {
			return this.closeListeners.add(e), () => {
				this.closeListeners.delete(e);
			};
		}
		async close() {
			this.finish();
		}
		finish(e) {
			if (!this.closed) {
				this.closed = !0, this.port.close();
				for (const t of this.closeListeners) Promise.resolve(t(e)).catch(() => {});
				this.closeListeners.clear();
			}
		}
	};
	function Af(e) {
		return e instanceof Error ? {
			message: e.message,
			name: e.name,
			stack: e.stack
		} : {
			message: typeof e == "string" ? e : "JavaScript execution failed",
			name: "Error"
		};
	}
	function Of() {
		const e = globalThis;
		let t = { evaluate: globalThis.eval }, a = Promise.resolve();
		e.addEventListener("message", (r) => {
			if (r.data.type === "js-kernel:agent-port") {
				const c = r.ports[0];
				if (c == null) return;
				const l = new Pf(new Ef(c)), p = async (C) => {
					await l.display(C);
				}, f = async (C) => {
					await l.display(C);
				};
				e.nodeRepl = { write: p }, Object.assign(e, { display: p }), e.setupBrowserRuntime = async () => {
					const { apiManifest: C, disabledMemberIds: E } = await l.setup();
					return wf({
						apiManifest: C,
						disabledMemberIds: new Set(E),
						displayBridge: {
							displayImage: f,
							displayValue: p
						},
						executeAgentCommand: (N) => l.execute(N)
					});
				};
				return;
			}
			const { id: s, script: o } = r.data;
			a = a.then(async () => {
				try {
					let c = t;
					await t.evaluate(\`(async function () {
arguments[0]({ evaluate(source) { return eval(source); } });
\${o}
})\`)((l) => {
						c = l;
					}), t = c, e.postMessage({
						id: s,
						ok: !0
					});
				} catch (c) {
					e.postMessage({
						error: Af(c),
						id: s,
						ok: !1
					});
				}
			});
		});
	}
	Of();
})();
`,o=typeof self<"u"&&self.Blob&&new Blob(["(self.URL || self.webkitURL).revokeObjectURL(self.location.href);",c],{type:"text/javascript;charset=utf-8"});function h(n){let e;try{if(e=o&&(self.URL||self.webkitURL).createObjectURL(o),!e)throw"";const t=new Worker(e,{name:n?.name});return t.addEventListener("error",()=>{(self.URL||self.webkitURL).revokeObjectURL(e)}),t}catch{return new Worker("data:text/javascript;charset=utf-8,"+encodeURIComponent(c),{name:n?.name})}}var p=class{pending=new Map;nextRequestId=0;resetError;worker=null;constructor(n){this.onAgentPort=n}executeJs(n){if(this.resetError!=null)return Promise.reject(this.resetError);const e=this.getWorker(),t=String(this.nextRequestId++);return new Promise((i,a)=>{this.pending.set(t,{reject:a,resolve:i});try{e.postMessage({id:t,script:n,type:"js-kernel:execute"})}catch(r){this.fail(r)}})}getWorker(){if(this.worker!=null)return this.worker;const n=new h;n.addEventListener("message",t=>{l(t.data)&&this.handleResponse(t.data)}),n.addEventListener("error",t=>{this.fail(new Error(t.message||"JavaScript worker failed"))}),n.addEventListener("messageerror",()=>{this.fail(new Error("JavaScript worker returned an invalid result"))});const e=new MessageChannel;return n.postMessage({type:"js-kernel:agent-port"},[e.port1]),this.onAgentPort(e.port2),this.worker=n,n}handleResponse(n){const e=this.pending.get(n.id);if(e==null)return;if(this.pending.delete(n.id),n.ok){e.resolve();return}const t=new Error(n.error?.message??"JavaScript execution failed");t.name=n.error?.name??"Error",n.error?.stack!=null&&(t.stack=n.error.stack),e.reject(t)}fail(n){this.worker?.terminate(),this.worker=null;const e=new Error(`${n instanceof Error?n.message:"JavaScript worker stopped"}; this task's JavaScript kernel will be reset.`);e.name="JsKernelWorkerResetError",this.resetError=e;for(const t of this.pending.values())t.reject(e);this.pending.clear()}},m=new p(n=>{window.parent.postMessage({type:"js-kernel:agent-port"},"*",[n])});function f(){window.addEventListener("message",n=>{if(n.source!==window.parent||!d(n.data)||n.data.type!=="js-kernel:execute")return;const e=n.ports[0];e!=null&&_(n.data,e)}),window.parent.postMessage({type:"js-kernel:ready"},"*")}async function _(n,e){try{await m.executeJs(n.script),e.postMessage({id:n.id,ok:!0})}catch(t){e.postMessage({error:u(t),id:n.id,ok:!1})}finally{e.close()}}f();
